const BACKEND_URL = 'http://localhost:5000'; // Deploy pannina pinbu change pannanum

async function payNow() {
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const amount = document.getElementById('amount').value;
  const statusDiv = document.getElementById('status');

  if (!name || !email || !amount) {
    statusDiv.className = 'error';
    statusDiv.textContent = 'Please fill all fields!';
    return;
  }

  try {
    // Backend la order create panna
    const response = await fetch(`${BACKEND_URL}/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: parseInt(amount) }),
    });

    const orderData = await response.json();

    // Razorpay checkout open panna
    const options = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'Risse N',
      description: 'Payment',
      order_id: orderData.orderId,
      prefill: { name, email },
      theme: { color: '#667eea' },
      handler: async function (paymentResponse) {
        // Payment verify panna
        const verifyRes = await fetch(`${BACKEND_URL}/verify-payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(paymentResponse),
        });
        const verifyData = await verifyRes.json();

        statusDiv.className = verifyData.success ? 'success' : 'error';
        statusDiv.textContent = verifyData.message;
      },
    };

    const rzp = new Razorpay(options);
    rzp.open();

  } catch (error) {
    statusDiv.className = 'error';
    statusDiv.textContent = 'Error: ' + error.message;
  }
}

