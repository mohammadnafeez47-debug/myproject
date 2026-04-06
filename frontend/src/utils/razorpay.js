export const loadRazorpay = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

export const displayRazorpay = async (orderData, onSuccess, onFailure) => {
  const res = await loadRazorpay();

  if (!res) {
    alert('Razorpay SDK failed to load. Please check your internet connection.');
    return;
  }

  const options = {
    key: orderData.key,
    amount: orderData.amount,
    currency: orderData.currency,
    name: 'Doctor Appointment System',
    description: 'Appointment Booking Payment',
    order_id: orderData.order_id,
    handler: function (response) {
      onSuccess(response);
    },
    prefill: {
      name: orderData.prefill?.name || '',
      email: orderData.prefill?.email || '',
      contact: orderData.prefill?.contact || '',
    },
    theme: {
      color: '#4f6df5',
    },
    modal: {
      ondismiss: function() {
        onFailure('Payment cancelled by user');
      }
    }
  };

  const paymentObject = new window.Razorpay(options);
  paymentObject.open();
};
