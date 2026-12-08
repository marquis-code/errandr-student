<template>
  <div class="mx-auto max-w-3xl space-y-4 animate-fade-in">
    <!-- Profile -->
    <section class="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <div class="flex flex-col items-center gap-4 border-b border-gray-50 p-4 sm:flex-row sm:items-center">
        <div class="group relative shrink-0 cursor-pointer" @click="triggerFileInput">
          <img
            v-if="formData.avatar"
            :src="formData.avatar"
            class="h-20 w-20 rounded-full border border-gray-100 object-cover"
            alt="Avatar"
          />
          <div
            v-else
            class="flex h-20 w-20 items-center justify-center rounded-full border border-gray-100 bg-gray-900 text-2xl font-bold uppercase text-white"
          >
            {{ userInitials }}
          </div>
          <div class="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
            <Camera class="h-5 w-5 text-white" />
          </div>
          <button
            type="button"
            class="absolute -bottom-0.5 -right-0.5 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-gray-100 bg-white text-gray-600 shadow-sm transition-colors hover:text-parentPrimary"
          >
            <Loader2 v-if="uploading" class="h-3.5 w-3.5 animate-spin" />
            <Camera v-else class="h-3.5 w-3.5" />
          </button>
          <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="handleFileUpload" />
        </div>

        <div class="min-w-0 flex-1 text-center sm:text-left">
          <h2 class="truncate text-[17px] font-black leading-tight text-gray-900">{{ fullName }}</h2>
          <p class="mt-0.5 truncate text-[12px] font-medium text-gray-500">{{ user?.email }}</p>
        </div>

        <button
          type="button"
          :disabled="saving"
          class="flex shrink-0 items-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-[12px] font-bold text-white transition-colors hover:bg-gray-800 disabled:opacity-50"
          @click="handleSave"
        >
          <Loader2 v-if="saving" class="h-3.5 w-3.5 animate-spin" />
          {{ saving ? 'Saving…' : 'Save changes' }}
        </button>
      </div>

      <div class="p-4">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label class="block">
            <span class="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-gray-400">First name</span>
            <input
              v-model="formData.firstName"
              type="text"
              class="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] font-semibold text-gray-900 outline-none transition-all focus:border-parentPrimary focus:bg-white focus:ring-2 focus:ring-parentPrimary/10"
            />
          </label>

          <label class="block">
            <span class="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-gray-400">Last name</span>
            <input
              v-model="formData.lastName"
              type="text"
              class="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] font-semibold text-gray-900 outline-none transition-all focus:border-parentPrimary focus:bg-white focus:ring-2 focus:ring-parentPrimary/10"
            />
          </label>

          <label class="block">
            <span class="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-gray-400">Mobile number</span>
            <input
              v-model="formData.phone"
              type="tel"
              placeholder="+234"
              class="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] font-semibold text-gray-900 outline-none transition-all focus:border-parentPrimary focus:bg-white focus:ring-2 focus:ring-parentPrimary/10"
            />
          </label>

          <label class="block">
            <span class="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-gray-400">Email</span>
            <input
              :value="user?.email"
              type="email"
              readonly
              class="w-full cursor-not-allowed rounded-xl border border-gray-100 bg-gray-100 px-3 py-2.5 text-[13px] font-medium text-gray-500 outline-none"
            />
          </label>

          <label class="block">
            <span class="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-gray-400">Date of birth</span>
            <input
              v-model="formData.dateOfBirth"
              type="date"
              class="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] font-semibold text-gray-900 outline-none transition-all focus:border-parentPrimary focus:bg-white focus:ring-2 focus:ring-parentPrimary/10"
            />
          </label>

          <label class="block">
            <span class="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-gray-400">Gender</span>
            <select
              v-model="formData.gender"
              class="w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] font-semibold text-gray-900 outline-none transition-all focus:border-parentPrimary focus:bg-white focus:ring-2 focus:ring-parentPrimary/10"
            >
              <option value="" disabled>Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Prefer not to say</option>
            </select>
          </label>
        </div>
      </div>
    </section>

    <!-- Addresses -->
    <section class="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <div class="flex items-center justify-between gap-3 border-b border-gray-50 p-4">
        <div class="min-w-0">
          <h2 class="text-[15px] font-bold text-gray-900">My addresses</h2>
          <p class="mt-0.5 text-[11.5px] font-medium text-gray-500">Home and work, offered at checkout</p>
        </div>
        <button
          type="button"
          class="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-gray-200 bg-gray-50 text-gray-900 transition-colors hover:border-parentPrimary hover:text-parentPrimary"
          aria-label="Add an address"
          @click="openAddressModal"
        >
          <Plus class="h-4 w-4" />
        </button>
      </div>

      <div class="space-y-3 p-4">
        <div v-for="field in addressFields" :key="field.key">
          <p class="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">{{ field.label }}</p>
          <div class="flex items-center gap-2.5 rounded-xl border border-gray-100 bg-white p-2.5 transition-colors focus-within:border-parentPrimary/50">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gray-50 text-gray-400">
              <component :is="field.icon" class="h-4 w-4" />
            </span>
            <input
              v-model="(formData as any)[field.key]"
              type="text"
              :placeholder="field.placeholder"
              class="min-w-0 flex-1 bg-transparent text-[13px] font-semibold text-gray-900 outline-none placeholder:font-medium placeholder:text-gray-400"
            />
            <button
              v-if="(formData as any)[field.key]"
              type="button"
              class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-gray-300 hover:bg-gray-50 hover:text-rose-500"
              :aria-label="'Clear ' + field.label"
              @click="clearAddress(field.key)"
            >
              <X class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <button
          type="button"
          :disabled="savingAddresses"
          class="w-full rounded-xl border border-gray-200 bg-white py-2.5 text-[12px] font-bold text-gray-700 transition-colors hover:border-parentPrimary hover:text-parentPrimary disabled:opacity-50"
          @click="saveAddresses"
        >
          {{ savingAddresses ? 'Saving…' : 'Save addresses' }}
        </button>
      </div>
    </section>

    <!-- Add address sheet -->
    <Teleport to="body">
      <div
        v-if="addressModalOpen"
        class="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        @click.self="addressModalOpen = false"
      >
        <div class="w-full rounded-t-[24px] bg-white p-5 shadow-2xl sm:max-w-sm sm:rounded-2xl">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="text-[16px] font-black text-gray-900">Add an address</h3>
              <p class="mt-0.5 text-[11.5px] text-gray-500">Saved to your profile and offered at checkout.</p>
            </div>
            <button type="button" class="grid h-8 w-8 place-items-center rounded-lg bg-gray-50 text-gray-400" aria-label="Close" @click="addressModalOpen = false">
              <X class="h-4 w-4" />
            </button>
          </div>

          <div class="mt-4 grid grid-cols-2 gap-2">
            <button
              v-for="type in addressTypes"
              :key="type.key"
              type="button"
              class="rounded-xl border px-3 py-2.5 text-[12px] font-bold transition-colors"
              :class="newAddressType === type.key ? 'border-parentPrimary bg-parentPrimary/10 text-parentPrimary' : 'border-gray-200 bg-white text-gray-600'"
              @click="newAddressType = type.key"
            >
              {{ type.label }}
            </button>
          </div>

          <textarea
            v-model="newAddress"
            rows="3"
            placeholder="e.g. Block 4, Room 12, CMUL"
            class="mt-3 w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] font-semibold text-gray-900 outline-none focus:border-parentPrimary focus:bg-white"
          />

          <div class="mt-4 flex gap-2">
            <button
              type="button"
              class="flex-1 rounded-xl border border-gray-200 py-3 text-[12.5px] font-bold text-gray-700"
              @click="addressModalOpen = false"
            >
              Cancel
            </button>
            <button
              type="button"
              :disabled="!newAddress.trim() || savingAddresses"
              class="flex-1 rounded-xl bg-gray-900 py-3 text-[12.5px] font-bold text-white disabled:opacity-50"
              @click="addAddress"
            >
              {{ savingAddresses ? 'Saving…' : 'Save address' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useUser } from '@/composables/modules/auth/user';
import { Camera, Plus, Home, Briefcase, Loader2, X } from 'lucide-vue-next';
import { users_api } from '@/api_factory/modules/users';
import { upload_api } from '@/api_factory/modules/upload';
import { useCustomToast } from '@/composables/core/useCustomToast';

const { user, fullName, setUser } = useUser();
const { showToast } = useCustomToast();

definePageMeta({ layout: 'student' });
useHead({ title: 'My Profile - Errandr' });

const userInitials = computed(() => {
  if (!user.value) return 'S';
  const first = user.value.firstName || '';
  const last = user.value.lastName || '';
  return (first[0] || last[0] || user.value.email?.[0] || 'S').toUpperCase();
});

const fileInput = ref<HTMLInputElement | null>(null);
const uploading = ref(false);
const saving = ref(false);
const savingAddresses = ref(false);

const formData = reactive({
  firstName: '',
  lastName: '',
  phone: '',
  dateOfBirth: '',
  gender: '',
  homeAddress: '',
  workAddress: '',
  avatar: '',
});

const addressFields = [
  { key: 'homeAddress' as const, label: 'Home address', placeholder: 'Add a home address', icon: Home },
  { key: 'workAddress' as const, label: 'Work address', placeholder: 'Add a work address', icon: Briefcase },
];

const addressModalOpen = ref(false);
const newAddress = ref('');
const newAddressType = ref<'homeAddress' | 'workAddress'>('homeAddress');
const addressTypes = [
  { key: 'homeAddress' as const, label: 'Home' },
  { key: 'workAddress' as const, label: 'Work' },
];

onMounted(() => {
  if (!user.value) return;
  formData.firstName = user.value.firstName || '';
  formData.lastName = user.value.lastName || '';
  formData.phone = user.value.phone || user.value.phoneNumber || '';
  formData.avatar = user.value.avatar || '';
  formData.gender = user.value.gender || '';
  formData.homeAddress = user.value.homeAddress || '';
  formData.workAddress = user.value.workAddress || '';

  if (user.value.dateOfBirth) {
    const date = new Date(user.value.dateOfBirth);
    if (!Number.isNaN(date.getTime())) formData.dateOfBirth = date.toISOString().split('T')[0];
  }
});

const triggerFileInput = () => fileInput.value?.click();

const handleFileUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  uploading.value = true;
  try {
    const res = await upload_api.uploadFile(file, 'image');
    formData.avatar = res.data?.url || res.data?.secure_url || res.data;
    showToast({
      title: 'Success',
      message: 'Avatar uploaded. Save changes to apply it.',
      toastType: 'success',
    });
  } catch (err: any) {
    showToast({
      title: 'Error',
      message: err.response?.data?.message || 'Failed to upload avatar',
      toastType: 'error',
    });
  } finally {
    uploading.value = false;
    target.value = '';
  }
};

const handleSave = async () => {
  saving.value = true;
  try {
    const payload = { ...formData };
    if (!payload.dateOfBirth) delete (payload as any).dateOfBirth;

    const res = await users_api.updateProfile(payload);
    setUser(res.data?.user || res.data);

    showToast({
      title: 'Profile updated',
      message: 'Your personal information has been saved.',
      toastType: 'success',
    });
  } catch (err: any) {
    showToast({
      title: 'Update failed',
      message: err.response?.data?.message || 'Failed to update profile',
      toastType: 'error',
    });
  } finally {
    saving.value = false;
  }
};

const saveAddresses = async () => {
  savingAddresses.value = true;
  try {
    const res = await users_api.updateProfile({
      homeAddress: formData.homeAddress,
      workAddress: formData.workAddress,
    });
    setUser(res.data?.user || res.data);
    showToast({ title: 'Addresses saved', message: 'They will appear at checkout.', toastType: 'success' });
    return true;
  } catch (err: any) {
    showToast({
      title: 'Could not save addresses',
      message: err.response?.data?.message || 'Please try again.',
      toastType: 'error',
    });
    return false;
  } finally {
    savingAddresses.value = false;
  }
};

const openAddressModal = () => {
  newAddress.value = '';
  newAddressType.value = formData.homeAddress ? 'workAddress' : 'homeAddress';
  addressModalOpen.value = true;
};

const addAddress = async () => {
  const value = newAddress.value.trim();
  if (!value) return;
  formData[newAddressType.value] = value;
  const saved = await saveAddresses();
  if (saved) addressModalOpen.value = false;
};

const clearAddress = (key: 'homeAddress' | 'workAddress') => {
  formData[key] = '';
};
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
