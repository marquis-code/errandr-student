import { ref } from 'vue';
import { orders_api } from "@/api_factory/modules/orders";
import { useCustomToast } from "@/composables/core/useCustomToast";

export const useStudentOrders = () => {
  const { showToast } = useCustomToast();
  const loading = ref(false);
  const orders = ref<any[]>([]);

  const fetchOrders = async () => {
    loading.value = true;
    try {
      const res = await orders_api.getOrders();
      orders.value = res?.data?.orders || res?.data || [];
    } finally {
      loading.value = false;
    }
  };

  const cancelOrder = async (id: string) => {
    try {
      await orders_api.cancelOrder(id);
      showToast({
        title: "Order Cancelled",
        message: "Your order has been successfully cancelled.",
        toastType: "info",
      });
      await fetchOrders();
    } catch (e) { /* Error handled by axios */ }
  };

  const createOrder = async (payload: any) => {
    loading.value = true;
    try {
      const res: any = await orders_api.createOrder(payload);
      // The axios interceptor returns provider/API errors as data. Do not turn
      // those into a silent empty order list — surface the real reason.
      if (res?.type === 'ERROR' || Number(res?.statusCode || 0) >= 400 || Number(res?.status || 0) >= 400) {
        const message = res?.data?.message || res?.message || 'The order could not be created.';
        throw new Error(Array.isArray(message) ? message.join(', ') : message);
      }
      const order = res?.data ?? res;
      if (!order?._id) throw new Error('The order was not created. Please try again.');
      return order;
    } finally {
      loading.value = false;
    }
  };

  return { loading, orders, fetchOrders, cancelOrder, createOrder };
};
