<template>
  <div :id="anchorId || undefined" class="scroll-mt-24 rounded-2xl border border-orange-200/80 bg-white p-4 sm:p-5">
    <div class="flex items-center gap-2.5">
      <span class="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#FF5C1A] text-white">
        <Users class="h-4 w-4" aria-hidden="true" />
      </span>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <h3 class="text-sm font-black text-gray-900">Who is paying?</h3>
          <span v-if="modelValue" class="rounded-full border border-orange-100 bg-orange-50 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-[#B34612]">
            {{ modelValue === 'split_bill' ? 'Split bill' : 'Sponsor pays' }}
          </span>
        </div>
        <p class="text-[11px] font-medium text-gray-500">Choose before you press Pay.</p>
      </div>
    </div>
    <div class="mt-3 grid grid-cols-2 gap-2.5">
      <button
        type="button"
        :aria-pressed="modelValue === 'split_bill'"
        @click="$emit('update:modelValue', 'split_bill')"
        class="rounded-xl border p-3 text-left transition-all"
        :class="modelValue === 'split_bill' ? 'border-[#FF5C1A] bg-orange-50/70 ring-1 ring-[#FF5C1A]/20' : 'border-gray-200 bg-white hover:border-orange-300'"
      >
        <span class="flex items-center justify-between gap-2">
          <strong class="text-xs font-black text-gray-900">Split the Bill</strong>
          <span class="grid h-4 w-4 shrink-0 place-items-center rounded-full border" :class="modelValue === 'split_bill' ? 'border-[#FF5C1A]' : 'border-gray-300'">
            <span v-if="modelValue === 'split_bill'" class="h-2 w-2 rounded-full bg-[#FF5C1A]" />
          </span>
        </span>
        <span class="mt-1 block text-[10.5px] font-medium leading-snug text-gray-500">Own items + equal share of delivery and fees.</span>
      </button>
      <button
        type="button"
        :aria-pressed="modelValue === 'sponsor'"
        @click="$emit('update:modelValue', 'sponsor')"
        class="rounded-xl border p-3 text-left transition-all"
        :class="modelValue === 'sponsor' ? 'border-[#FF5C1A] bg-orange-50/70 ring-1 ring-[#FF5C1A]/20' : 'border-gray-200 bg-white hover:border-orange-300'"
      >
        <span class="flex items-center justify-between gap-2">
          <strong class="text-xs font-black text-gray-900">I'm Sponsoring</strong>
          <span class="grid h-4 w-4 shrink-0 place-items-center rounded-full border" :class="modelValue === 'sponsor' ? 'border-[#FF5C1A]' : 'border-gray-300'">
            <span v-if="modelValue === 'sponsor'" class="h-2 w-2 rounded-full bg-[#FF5C1A]" />
          </span>
        </span>
        <span class="mt-1 block text-[10.5px] font-medium leading-snug text-gray-500">You pay the full amount for everyone.</span>
      </button>
    </div>
    <p v-if="!modelValue" class="mt-2 text-[10.5px] font-bold text-amber-700">Pick one to continue.</p>
    <p v-if="modelValue === 'split_bill'" class="mt-2.5 flex items-start gap-1.5 text-[10.5px] font-medium leading-relaxed text-gray-500">
      <Wallet class="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
      <span>Each participant's share is collected automatically from their Erranders wallet when you press Pay. Anyone short gets a top-up request first.</span>
    </p>
  </div>
</template>

<script setup lang="ts">
import { Users, Wallet } from 'lucide-vue-next'

defineProps<{
  modelValue: string
  anchorId?: string
}>()

defineEmits<{
  (event: 'update:modelValue', value: string): void
}>()
</script>
