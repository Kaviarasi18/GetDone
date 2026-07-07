import { supabase } from "../lib/supabase";

export async function getWallet(userId) {
  if (!userId) return null;
  const { data, error } = await supabase
    .from("wallets")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function ensureWallet(userId) {
  if (!userId) return null;
  const existing = await getWallet(userId);
  if (existing) return existing;

  const { data, error } = await supabase
    .from("wallets")
    .insert({ user_id: userId, balance: 0, reserved_balance: 0 })
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getTransactionHistory(userId, limit = 50) {
  if (!userId) return [];
  const { data, error } = await supabase
    .from("wallet_transactions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

export async function getWalletBalance(userId) {
  const wallet = await getWallet(userId);
  if (!wallet) return { balance: 0, reserved_balance: 0, available: 0 };
  return {
    balance: Number(wallet.balance),
    reserved_balance: Number(wallet.reserved_balance),
    available: Number(wallet.balance) - Number(wallet.reserved_balance),
  };
}

export async function processDeposit(userId, amount, paymentId, paymentProvider = "razorpay") {
  if (!userId || !amount || amount <= 0) throw new Error("Invalid deposit amount");

  const wallet = await ensureWallet(userId);

  const balanceBefore = Number(wallet.balance);
  const balanceAfter = balanceBefore + Number(amount);

  const { error: walletError } = await supabase
    .from("wallets")
    .update({ balance: balanceAfter, updated_at: new Date().toISOString() })
    .eq("user_id", userId);

  if (walletError) throw walletError;

  const { error: txError } = await supabase
    .from("wallet_transactions")
    .insert({
      user_id: userId,
      type: "deposit",
      amount: Number(amount),
      balance_before: balanceBefore,
      balance_after: balanceAfter,
      reserved_before: Number(wallet.reserved_balance),
      reserved_after: Number(wallet.reserved_balance),
      description: `Wallet top-up via ${paymentProvider}`,
      payment_provider: paymentProvider,
      payment_id: paymentId,
      status: "completed",
    });

  if (txError) throw txError;

  return { balance: balanceAfter };
}

export async function reserveFundsForJob(userId, amount, jobId) {
  const { data, error } = await supabase.rpc("reserve_funds_for_job", {
    p_user_id: userId,
    p_amount: Number(amount),
    p_job_id: Number(jobId),
  });

  if (error) throw error;
  if (!data.success) throw new Error(data.error || "Failed to reserve funds");
  return data;
}

export async function releaseFundsForJob(jobId) {
  const { data, error } = await supabase.rpc("release_funds_for_job", {
    p_job_id: Number(jobId),
  });

  if (error) throw error;
  if (!data.success) throw new Error(data.error || "Failed to release funds");
  return data;
}

export async function transferFundsToWorker(jobId) {
  const { data, error } = await supabase.rpc("transfer_funds_to_worker", {
    p_job_id: Number(jobId),
  });

  if (error) throw error;
  if (!data.success) throw new Error(data.error || "Failed to transfer funds");
  return data;
}
