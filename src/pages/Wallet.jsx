import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/Usercontext";
import { getWallet, getTransactionHistory, processDeposit, ensureWallet } from "../server/Walletserver";
import { createRazorpayOrder, openRazorpayCheckout } from "../lib/razorpay";
import { formatCurrency } from "../lib/currency";
import { toast } from "react-hot-toast";
import {
  WalletIcon, ArrowUpCircleIcon, ArrowDownCircleIcon,
  ClockIcon, LockClosedIcon, CheckCircleIcon, XCircleIcon,
  BanknotesIcon, ShieldCheckIcon
} from "@heroicons/react/24/solid";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";

const TXN_CONFIG = {
  deposit: { icon: ArrowDownCircleIcon, bg: "bg-emerald-500/10", text: "text-emerald-400", label: "Deposit" },
  escrow_hold: { icon: LockClosedIcon, bg: "bg-amber-500/10", text: "text-amber-400", label: "Escrow Hold" },
  payment: { icon: ArrowUpCircleIcon, bg: "bg-red-500/10", text: "text-red-400", label: "Payment" },
  release: { icon: ArrowDownCircleIcon, bg: "bg-blue-500/10", text: "text-blue-400", label: "Funds Released" },
  refund: { icon: ArrowDownCircleIcon, bg: "bg-purple-500/10", text: "text-purple-400", label: "Refund" },
  withdrawal: { icon: ArrowUpCircleIcon, bg: "bg-orange-500/10", text: "text-orange-400", label: "Withdrawal" },
};
const DEFAULT_TXN_CONFIG = { icon: BanknotesIcon, bg: "bg-white/5", text: "text-slate-400", label: "Transaction" };

function timeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function Wallet() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topUpAmount, setTopUpAmount] = useState("");
  const [processing, setProcessing] = useState(false);

  const fetchWallet = useCallback(async () => {
    if (!user?.id) return;
    try {
      const w = await ensureWallet(user.id);
      setWallet(w);
      const txs = await getTransactionHistory(user.id);
      setTransactions(txs);
    } catch (err) {
      console.error("Error fetching wallet:", err);
      if (err.message?.includes("relation \"wallets\" does not exist")) {
        toast.error("Wallet tables not found. Please run the SQL migration.");
      } else {
        toast.error("Unable to fetch wallet. Check your connection.");
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchWallet(); }, [fetchWallet]);

  const handleAddMoney = async (isSimulated = false) => {
    const amount = Number(topUpAmount);
    if (!amount || amount < 1) {
      toast.error("Please enter a valid amount (minimum ₹1)");
      return;
    }

    setProcessing(true);
    try {
      if (isSimulated) {
        // Direct deposit for demo purposes
        await processDeposit(
          user.id,
          amount,
          `demo_${Date.now()}`,
          "demo_mode"
        );
        toast.success(`₹${amount} added successfully (Simulation Mode)`);
        setTopUpAmount("");
        await fetchWallet();
        return;
      }

      // Logic for real Razorpay deposit
      const order = await createRazorpayOrder(amount);

      await openRazorpayCheckout({
        amount,
        orderId: order.id,
        prefill: {
          name: user?.user_metadata?.name || "",
          email: user?.email || "",
        },
        onSuccess: async (paymentResponse) => {
          try {
            await processDeposit(
              user.id,
              amount,
              paymentResponse.razorpay_payment_id,
              "razorpay"
            );
            toast.success(`₹${amount} added to your wallet successfully!`);
            setTopUpAmount("");
            await fetchWallet();
          } catch (err) {
            toast.error("Payment verified but failed to update wallet. Contact support.");
            console.error("Deposit processing error:", err);
          }
        },
        onError: (err) => {
          toast.error(err.message || "Payment failed or was cancelled");
        },
      });
    } catch (err) {
      if (err.message?.includes("Failed to load Razorpay SDK")) {
        toast.error("Unable to load payment gateway. Please try again.");
      } else if (err.message?.includes("Failed to create Razorpay order")) {
        toast.error("Payment service unavailable. Please deploy the Razorpay Edge Function or try again later.");
      } else {
        toast.error(err.message || "Failed to initiate payment");
      }
      console.error("Add money error:", err);
    } finally {
      setProcessing(false);
    }
  };

  const availableBalance = wallet ? Number(wallet.balance) - Number(wallet.reserved_balance) : 0;
  const totalBalance = wallet ? Number(wallet.balance) : 0;
  const reservedBalance = wallet ? Number(wallet.reserved_balance) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-7 h-7 border-2 border-electric border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const presets = [100, 200, 500, 1000, 2000, 5000];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-6 py-4 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-emerald-400 flex items-center justify-center border border-white/10">
            <WalletIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">Wallet</h1>
            <p className="text-[11px] text-slate-400">Manage your funds and transactions</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-28 md:pb-6 space-y-5">
        {/* Balance Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass rounded-2xl p-5 border border-white/10">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Available Balance</p>
            <p className="text-3xl font-black text-emerald-400">{formatCurrency(availableBalance)}</p>
            <p className="text-[10px] text-slate-500 mt-1">Ready to use</p>
          </div>
          <div className="glass rounded-2xl p-5 border border-white/10">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Reserved (Escrow)</p>
            <p className="text-3xl font-black text-amber-400">{formatCurrency(reservedBalance)}</p>
            <p className="text-[10px] text-slate-500 mt-1">Held for active jobs</p>
          </div>
          <div className="glass rounded-2xl p-5 border border-white/10">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Total Balance</p>
            <p className="text-3xl font-black text-white">{formatCurrency(totalBalance)}</p>
            <p className="text-[10px] text-slate-500 mt-1">Overall wallet value</p>
          </div>
        </div>

        {/* Add Money Section */}
        <div className="glass rounded-2xl p-5 md:p-6 border border-white/10">
          <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <ShieldCheckIcon className="w-4 h-4 text-emerald-400" />
            Add Money via Razorpay
          </h2>

          <div className="flex flex-wrap gap-2 mb-4">
            {presets.map((val) => (
              <button
                key={val}
                onClick={() => setTopUpAmount(String(val))}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  Number(topUpAmount) === val
                    ? "bg-electric/20 border-electric/40 text-electric"
                    : "bg-white/5 border-white/10 text-slate-400 hover:border-electric/30 hover:text-slate-200"
                }`}
              >
                {formatCurrency(val)}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-4 flex items-center text-slate-400 font-bold text-sm">₹</span>
              <input
                type="number"
                min="1"
                placeholder="Enter amount"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                className="w-full border border-white/10 bg-white/5 text-white pl-8 pr-4 py-3 rounded-xl focus:ring-4 focus:ring-electric/20 focus:border-electric/40 focus:outline-none text-sm font-medium"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleAddMoney(true)}
                disabled={processing || !topUpAmount || Number(topUpAmount) < 1}
                className="btn-secondary !py-3 px-6 text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2 border border-white/5"
              >
                Simulate Deposit (Demo)
              </button>
              <button
                onClick={() => handleAddMoney(false)}
                disabled={processing || !topUpAmount || Number(topUpAmount) < 1}
                className="btn-primary !py-3 px-8 text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
              >
                {processing ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                    Add Money
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Transaction History */}
        <div className="glass rounded-2xl border border-white/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <ClockIcon className="w-4 h-4 text-slate-400" />
              Transaction History
            </h2>
            <span className="text-[10px] text-slate-500 font-medium">{transactions.length} entries</span>
          </div>

          {transactions.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-sm">
              <BanknotesIcon className="w-10 h-10 mx-auto mb-3 text-slate-600" />
              No transactions yet. Add money to get started.
            </div>
          ) : (
            <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
              {transactions.map((txn) => {
                const config = TXN_CONFIG[txn.type] || DEFAULT_TXN_CONFIG;
                const Icon = config.icon;
                const isCredit = txn.type === "deposit" || txn.type === "release" || txn.type === "refund";
                return (
                  <div key={txn.id} className="flex items-start gap-3 px-5 py-4 hover:bg-white/5 transition">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${config.bg}`}>
                      <Icon className={`w-4.5 h-4.5 ${config.text}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className={`text-xs font-bold ${config.text}`}>{config.label}</span>
                        <span className={`text-sm font-black ${isCredit ? "text-emerald-400" : "text-red-400"}`}>
                          {isCredit ? "+" : "-"}{formatCurrency(txn.amount)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 truncate">{txn.description || ""}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] text-slate-600">{timeAgo(txn.created_at)}</span>
                        {txn.status === "completed" && <CheckCircleIcon className="w-3 h-3 text-emerald-500" />}
                        {txn.status === "failed" && <XCircleIcon className="w-3 h-3 text-red-500" />}
                        {txn.status === "pending" && <ClockIcon className="w-3 h-3 text-amber-500" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
