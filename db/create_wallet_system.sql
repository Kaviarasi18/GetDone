-- =============================================
-- SQL Migration: Wallet System
-- Run this in your Supabase SQL Editor
-- =============================================

-- 1. Create wallets table
CREATE TABLE IF NOT EXISTS public.wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  reserved_balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast wallet lookups
CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets(user_id);

-- 2. Create wallet_transactions table
CREATE TABLE IF NOT EXISTS public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('deposit', 'escrow_hold', 'payment', 'release', 'refund', 'withdrawal')),
  amount DECIMAL(12, 2) NOT NULL,
  balance_before DECIMAL(12, 2) NOT NULL,
  balance_after DECIMAL(12, 2) NOT NULL,
  reserved_before DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  reserved_after DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  reference_type TEXT,
  reference_id TEXT,
  description TEXT,
  status TEXT DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed')),
  payment_provider TEXT,
  payment_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for fast transaction queries
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_user_id ON wallet_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_user_created ON wallet_transactions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_reference ON wallet_transactions(reference_id);

-- 3. Add wallet-related columns to jobs table
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS wallet_reserved BOOLEAN DEFAULT FALSE;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS wallet_reserved_amount DECIMAL(12, 2) DEFAULT 0.00;

-- 4. Enable RLS on wallets
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view their own wallet" ON public.wallets;
DROP POLICY IF EXISTS "Users can update their own wallet" ON public.wallets;
DROP POLICY IF EXISTS "System can manage wallets" ON public.wallets;

-- RLS: Users can only see their own wallet
CREATE POLICY "Users can view their own wallet"
  ON public.wallets FOR SELECT
  USING (auth.uid() = user_id);

-- RLS: Users can update their own wallet (for deposits)
CREATE POLICY "Users can update their own wallet"
  ON public.wallets FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow service_role to manage all wallets (for system operations)
CREATE POLICY "System can manage wallets"
  ON public.wallets FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- 5. Enable RLS on wallet_transactions
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view their own transactions" ON public.wallet_transactions;
DROP POLICY IF EXISTS "Users can insert their own transactions" ON public.wallet_transactions;
DROP POLICY IF EXISTS "System can manage transactions" ON public.wallet_transactions;

-- RLS: Users can only see their own transactions
CREATE POLICY "Users can view their own transactions"
  ON public.wallet_transactions FOR SELECT
  USING (auth.uid() = user_id);

-- RLS: Users can insert their own transactions (for deposits)
CREATE POLICY "Users can insert their own transactions"
  ON public.wallet_transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Allow service_role to manage all transactions (for system operations)
CREATE POLICY "System can manage transactions"
  ON public.wallet_transactions FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- 6. Auto-create wallet on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user_wallet()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.wallets (user_id, balance, reserved_balance)
  VALUES (NEW.id, 0.00, 0.00)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop and recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created_wallet ON auth.users;
CREATE TRIGGER on_auth_user_created_wallet
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_wallet();

-- 7. Auto-create wallets for existing users (run once)
INSERT INTO public.wallets (user_id, balance, reserved_balance)
SELECT id, 0.00, 0.00 FROM auth.users
WHERE id NOT IN (SELECT user_id FROM public.wallets)
ON CONFLICT (user_id) DO NOTHING;

-- 8. Enable Realtime for wallets
ALTER PUBLICATION supabase_realtime ADD TABLE wallets;
ALTER PUBLICATION supabase_realtime ADD TABLE wallet_transactions;

-- =============================================
-- RPC Functions for Wallet Operations
-- These run with SECURITY DEFINER (admin privileges)
-- =============================================

-- 9. Reserve funds for a job (escrow)
CREATE OR REPLACE FUNCTION public.reserve_funds_for_job(
  p_user_id UUID,
  p_amount DECIMAL,
  p_job_id BIGINT
) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_wallet public.wallets%ROWTYPE;
  v_balance_before DECIMAL;
  v_reserved_before DECIMAL;
BEGIN
  -- Lock the wallet row to prevent race conditions
  SELECT * INTO v_wallet
  FROM public.wallets
  WHERE user_id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Wallet not found');
  END IF;

  IF v_wallet.balance - v_wallet.reserved_balance < p_amount THEN
    RETURN jsonb_build_object('success', false, 'error', 'Insufficient available balance');
  END IF;

  v_balance_before := v_wallet.balance;
  v_reserved_before := v_wallet.reserved_balance;

  -- Update wallet: increase reserved balance, keep total balance same
  UPDATE public.wallets
  SET reserved_balance = reserved_balance + p_amount,
      updated_at = NOW()
  WHERE user_id = p_user_id;

  -- Record the transaction
  INSERT INTO public.wallet_transactions (
    user_id, type, amount, balance_before, balance_after,
    reserved_before, reserved_after,
    reference_type, reference_id, description, status
  ) VALUES (
    p_user_id, 'escrow_hold', p_amount,
    v_balance_before, v_balance_before,
    v_reserved_before, v_reserved_before + p_amount,
    'job', p_job_id::TEXT,
    'Funds reserved for job #' || p_job_id,
    'completed'
  );

  -- Mark job as wallet_reserved
  UPDATE public.jobs
  SET wallet_reserved = TRUE,
      wallet_reserved_amount = p_amount
  WHERE id = p_job_id;

  RETURN jsonb_build_object('success', true);
END;
$$;

-- 10. Release reserved funds back to hirer (on cancellation)
CREATE OR REPLACE FUNCTION public.release_funds_for_job(
  p_job_id BIGINT
) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_job public.jobs%ROWTYPE;
  v_wallet public.wallets%ROWTYPE;
  v_balance_before DECIMAL;
  v_reserved_before DECIMAL;
BEGIN
  SELECT * INTO v_job FROM public.jobs WHERE id = p_job_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Job not found');
  END IF;

  IF NOT v_job.wallet_reserved OR v_job.wallet_reserved_amount <= 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'No funds reserved for this job');
  END IF;

  SELECT * INTO v_wallet
  FROM public.wallets
  WHERE user_id = v_job.user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Hirer wallet not found');
  END IF;

  v_balance_before := v_wallet.balance;
  v_reserved_before := v_wallet.reserved_balance;

  -- Reduce reserved balance (total balance stays the same)
  UPDATE public.wallets
  SET reserved_balance = GREATEST(reserved_balance - v_job.wallet_reserved_amount, 0),
      updated_at = NOW()
  WHERE user_id = v_job.user_id;

  -- Record the release transaction
  INSERT INTO public.wallet_transactions (
    user_id, type, amount, balance_before, balance_after,
    reserved_before, reserved_after,
    reference_type, reference_id, description, status
  ) VALUES (
    v_job.user_id, 'release', v_job.wallet_reserved_amount,
    v_balance_before, v_balance_before,
    v_reserved_before, GREATEST(v_reserved_before - v_job.wallet_reserved_amount, 0),
    'job', p_job_id::TEXT,
    'Funds released for cancelled job #' || p_job_id,
    'completed'
  );

  -- Unmark job reservation
  UPDATE public.jobs
  SET wallet_reserved = FALSE,
      wallet_reserved_amount = 0
  WHERE id = p_job_id;

  RETURN jsonb_build_object('success', true);
END;
$$;

-- 11. Transfer reserved funds from hirer to worker (on job completion)
--    Splits evenly among the selected workers
CREATE OR REPLACE FUNCTION public.transfer_funds_to_worker(
  p_job_id BIGINT
) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_job public.jobs%ROWTYPE;
  v_hirer_wallet public.wallets%ROWTYPE;
  v_worker_wallet public.wallets%ROWTYPE;
  v_amount_per_worker DECIMAL;
  v_selected_count INT;
  v_hirer_balance_before DECIMAL;
  v_hirer_reserved_before DECIMAL;
  v_transfer_amount DECIMAL;
  v_worker RECORD;
BEGIN
  SELECT * INTO v_job FROM public.jobs WHERE id = p_job_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Job not found');
  END IF;

  IF NOT v_job.wallet_reserved OR v_job.wallet_reserved_amount <= 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'No funds reserved for this job');
  END IF;

  -- Get all selected workers
  SELECT COUNT(*) INTO v_selected_count
  FROM public.applications
  WHERE job_id = p_job_id AND status = 'selected';

  IF v_selected_count = 0 THEN
    -- No selected workers, just release funds back
    RETURN public.release_funds_for_job(p_job_id);
  END IF;

  -- Calculate amount per worker (split evenly)
  v_amount_per_worker := v_job.wallet_reserved_amount / v_selected_count;

  -- Lock hirer wallet
  SELECT * INTO v_hirer_wallet
  FROM public.wallets
  WHERE user_id = v_job.user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Hirer wallet not found');
  END IF;

  v_hirer_balance_before := v_hirer_wallet.balance;
  v_hirer_reserved_before := v_hirer_wallet.reserved_balance;

  -- Reduce hirer balance and reserved balance by total reserved amount
  UPDATE public.wallets
  SET balance = GREATEST(balance - v_job.wallet_reserved_amount, 0),
      reserved_balance = GREATEST(reserved_balance - v_job.wallet_reserved_amount, 0),
      updated_at = NOW()
  WHERE user_id = v_job.user_id;

  -- Record debit transaction for hirer
  INSERT INTO public.wallet_transactions (
    user_id, type, amount, balance_before, balance_after,
    reserved_before, reserved_after,
    reference_type, reference_id, description, status
  ) VALUES (
    v_job.user_id, 'payment', v_job.wallet_reserved_amount,
    v_hirer_balance_before, GREATEST(v_hirer_balance_before - v_job.wallet_reserved_amount, 0),
    v_hirer_reserved_before, GREATEST(v_hirer_reserved_before - v_job.wallet_reserved_amount, 0),
    'job', p_job_id::TEXT,
    'Payment for job #' || p_job_id || ' (' || v_selected_count || ' worker(s))',
    'completed'
  );

  -- Transfer to each selected worker
  FOR v_worker IN
    SELECT user_id FROM public.applications
    WHERE job_id = p_job_id AND status = 'selected'
  LOOP
    -- Get or create worker wallet (with upsert)
    INSERT INTO public.wallets (user_id, balance, reserved_balance)
    VALUES (v_worker.user_id, 0, 0)
    ON CONFLICT (user_id) DO NOTHING;

    -- Lock and update worker wallet
    SELECT * INTO v_worker_wallet
    FROM public.wallets
    WHERE user_id = v_worker.user_id
    FOR UPDATE;

    -- Credit worker
    UPDATE public.wallets
    SET balance = balance + v_amount_per_worker,
        updated_at = NOW()
    WHERE user_id = v_worker.user_id;

    -- Record credit transaction for worker
    INSERT INTO public.wallet_transactions (
      user_id, type, amount,
      balance_before, balance_after,
      reserved_before, reserved_after,
      reference_type, reference_id, description, status
    ) VALUES (
      v_worker.user_id, 'deposit', v_amount_per_worker,
      v_worker_wallet.balance, v_worker_wallet.balance + v_amount_per_worker,
      0, 0,
      'job', p_job_id::TEXT,
      'Payment received for job #' || p_job_id,
      'completed'
    );
  END LOOP;

  -- Unmark job reservation
  UPDATE public.jobs
  SET wallet_reserved = FALSE,
      wallet_reserved_amount = 0
  WHERE id = p_job_id;

  RETURN jsonb_build_object('success', true, 'amount_per_worker', v_amount_per_worker, 'workers_paid', v_selected_count);
END;
$$;
