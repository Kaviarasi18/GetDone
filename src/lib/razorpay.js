const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || "";

function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(window.Razorpay);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error("Failed to load Razorpay SDK"));
    document.body.appendChild(script);
  });
}

export async function createRazorpayOrder(amount) {
  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
  const functionUrl = `${SUPABASE_URL}/functions/v1/create-razorpay-order`;

  const response = await fetch(functionUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: Number(amount),
      currency: "INR",
      receipt: `wallet_${Date.now()}`,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || "Failed to create Razorpay order");
  }

  return response.json();
}

export async function openRazorpayCheckout({ amount, orderId, prefill, onSuccess, onError }) {
  try {
    const Razorpay = await loadRazorpayScript();

    const options = {
      key: RAZORPAY_KEY_ID,
      amount: Math.round(amount * 100),
      currency: "INR",
      name: "GetDone",
      description: "Wallet Top-Up",
      order_id: orderId,
      prefill: {
        name: prefill?.name || "",
        email: prefill?.email || "",
        contact: prefill?.contact || "",
      },
      theme: { color: "#2563EB" },
      handler: function (response) {
        if (onSuccess) {
          onSuccess({
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
          });
        }
      },
      modal: {
        ondismiss: function () {
          if (onError) onError(new Error("Payment cancelled by user"));
        },
      },
    };

    const rzp = new Razorpay(options);
    rzp.on("payment.failed", function (response) {
      if (onError) onError(new Error(response.error.description || "Payment failed"));
    });
    rzp.open();
  } catch (err) {
    if (onError) onError(err);
  }
}
