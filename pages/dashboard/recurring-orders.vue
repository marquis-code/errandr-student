<template>
  <div class="recurring-page bg-white min-h-screen pb-24 animate-fade-in selection:bg-parentPrimary/15 selection:text-parentPrimary px-0">

    <!-- ============================================== -->
    <!-- ============================================== -->
    <!-- MEAL AUTOPILOT ACTIVE ROUTINE & KICKOFF BAR    -->
    <!-- ============================================== -->
    <div v-if="importedPlan" class="mt-1 sm:mt-2 mb-6 rounded-2xl sm:rounded-3xl bg-white border border-[#E7E2DA] p-3.5 sm:p-6 shadow-sm relative overflow-hidden">
      <!-- Top Status Row -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-gray-100">
        <div class="flex items-center gap-3.5">
          <div class="w-11 h-11 rounded-2xl bg-orange-50 text-[#FF5C1A] border border-orange-200 flex items-center justify-center shrink-0 shadow-sm">
            <Sparkles class="w-6 h-6" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                :class="isAutopilotActive ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-amber-100 text-amber-800 border border-amber-200'"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="isAutopilotActive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'"></span>
                {{ isAutopilotActive ? 'Autopilot Live & Synced' : 'Autopilot Paused' }}
              </span>
              <span class="text-xs text-gray-400 font-medium hidden sm:inline">• Meal Desk 7-Day Routine</span>
            </div>
            <h2 class="text-lg sm:text-xl font-black text-gray-900 mt-1 flex items-center gap-2">
              Weekly Campus Meal Roadmap
            </h2>
          </div>
        </div>

        <!-- Controls: Pause/Resume & Adjust on Meal Desk -->
        <div class="flex items-center gap-2 self-start md:self-auto">
          <button 
            type="button"
            @click="toggleAutopilotStatus"
            :class="[
              'px-3.5 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 active:scale-95 shadow-xs',
              isAutopilotActive 
                ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100' 
                : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
            ]"
          >
            <Pause v-if="isAutopilotActive" class="w-3.5 h-3.5" />
            <Play v-else class="w-3.5 h-3.5" />
            {{ isAutopilotActive ? 'Pause Autopilot' : 'Resume Autopilot' }}
          </button>
          <NuxtLink 
            to="/dashboard/meal-desk"
            class="px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-xs font-bold text-gray-700 border border-[#E7E2DA] transition-all flex items-center gap-1.5 shadow-xs active:scale-95"
          >
            <Edit2 class="w-3.5 h-3.5 text-[#FF5C1A]" />
            Adjust on Meal Desk
          </NuxtLink>
          <button 
            type="button" 
            @click="confirmClearImportedPlan"
            class="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-600 border border-rose-200 transition-all flex items-center gap-1.5 shadow-xs active:scale-95"
            title="Clear imported meal plan and restart"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            Clear Plan
          </button>
        </div>
      </div>

      <!-- Kickoff Date & End Date Configuration Bar -->
      <div class="py-4 border-b border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- Kickoff Start Date -->
        <div class="bg-[#FAF8F5] p-3.5 rounded-2xl border border-[#EFECE6]">
          <div class="flex items-center justify-between mb-1.5">
            <label class="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar class="w-3.5 h-3.5 text-[#FF5C1A]" /> Kickoff (Start Date)
            </label>
            <span class="text-[10px] font-bold text-[#FF5C1A] bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">
              Starts {{ kickoffLabel }}
            </span>
          </div>
          <div class="flex items-center gap-2">
            <input 
              type="date" 
              v-model="kickoffDate" 
              @change="onKickoffDateChanged"
              class="w-full bg-white border border-[#E7E2DA] rounded-xl px-3 py-2 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#FF5C1A]/20 focus:border-[#FF5C1A]"
            />
          </div>
          <div class="flex items-center gap-1.5 mt-2">
            <button 
              type="button" 
              @click="setKickoffTomorrow" 
              class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-gray-200 hover:border-[#FF5C1A] text-gray-700 hover:text-[#FF5C1A] transition-colors"
            >
              Tomorrow
            </button>
            <button 
              type="button" 
              @click="setKickoffNextMonday" 
              class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-gray-200 hover:border-[#FF5C1A] text-gray-700 hover:text-[#FF5C1A] transition-colors"
            >
              Next Monday
            </button>
          </div>
        </div>

        <!-- Completion End Date -->
        <div class="bg-[#FAF8F5] p-3.5 rounded-2xl border border-[#EFECE6] flex flex-col justify-between">
          <div>
            <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
              Cycle End Date ({{ cycleDuration }}-Day Duration)
            </span>
            <p class="text-sm font-black text-gray-900 mt-1">
              {{ calculatedEndDate }}
            </p>
          </div>
          <p class="text-[11px] text-gray-500 font-medium">
            Full {{ cycleDuration }}-day campus coverage automatically repeating or renewing.
          </p>
        </div>

        <!-- Next Delivery & Total -->
        <div class="bg-[#FAF8F5] p-3.5 rounded-2xl border border-[#EFECE6] flex flex-col justify-between">
          <div>
            <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
              Next Scheduled Delivery
            </span>
            <p class="text-xs font-bold text-emerald-700 flex items-center gap-1 mt-0.5">
              <Clock class="w-3.5 h-3.5 text-emerald-600" />
              {{ nextDeliveryInfo }}
            </p>
          </div>
          <div class="flex items-center justify-between text-xs pt-2 border-t border-gray-200/60 mt-2">
            <span class="text-gray-500 font-medium">{{ cycleDuration }}-Day All-Inclusive:</span>
            <span class="font-black text-[#FF5C1A]">₦{{ Number(importedPlan.totalCost || 0).toLocaleString() }}</span>
          </div>
        </div>
      </div>

      <!-- Sync Note Banner -->
      <div class="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-gray-600">
        <p class="flex items-center gap-1.5 font-medium">
          <CheckCircle2 class="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Every day's meals are auto-assigned to your calendar below based on your kickoff date. No manual entry needed.</span>
        </p>
        <span class="text-[11px] font-bold text-gray-400">
          {{ (importedPlan.days || []).length }} Days • {{ importedPlan.mealsPerDay || 2 }} Meals Daily
        </span>
      </div>
    </div>

    <!-- ============================================== -->
    <!-- MEAL DESK INTRODUCTION & LAUNCH SECTION        -->
    <!-- ============================================== -->
    <section
      v-else
      class="mt-1 sm:mt-2 mb-4 rounded-2xl border border-orange-100/90 bg-gradient-to-br from-[#FFF7F2] via-white to-white p-3.5 sm:p-4 shadow-xs"
    >
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-start gap-3 min-w-0">
          <div class="w-9 h-9 rounded-xl bg-[#FFF0E6] border border-orange-200/70 flex items-center justify-center text-[#FF5C1A] shrink-0 mt-0.5">
            <Sparkles class="w-4 h-4" aria-hidden="true" />
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="text-[10px] font-extrabold uppercase tracking-wider text-[#FF5C1A]">
                Meal Desk
              </span>
              <span class="text-[10px] text-gray-300" aria-hidden="true">•</span>
              <span class="text-[11px] font-semibold text-gray-500">Auto-fill your week</span>
            </div>
            <h2 class="text-sm sm:text-base font-extrabold text-gray-900 tracking-tight leading-snug mt-0.5">
              Plan meals once, run on Autopilot
            </h2>
            <p class="text-xs text-gray-500 mt-0.5 leading-snug">
              Set your budget &amp; favorite vendors, or add slots manually below.
            </p>
          </div>
        </div>

        <NuxtLink
          to="/dashboard/meal-desk"
          class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF5C1A] hover:bg-[#e54e12] text-white text-xs sm:text-sm font-bold shadow-[0_4px_14px_-4px_rgba(255,92,26,0.45)] transition-all active:scale-[0.98] shrink-0"
        >
          <span>Open Meal Desk</span>
          <ArrowRight class="w-3.5 h-3.5" aria-hidden="true" />
        </NuxtLink>
      </div>
    </section>

    <!-- Day Selector (Full-Week Visual Slot Mapper, Zero Horizontal Clipping) -->
    <section class="mb-5 rounded-2xl border border-gray-100 bg-white p-3.5 sm:p-4 shadow-xs">
      <div class="flex items-center justify-between gap-2 mb-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-xl bg-orange-50/80 border border-orange-100 flex items-center justify-center text-[#FF5C1A] shrink-0">
            <Calendar class="w-4 h-4" aria-hidden="true" />
          </div>
          <div class="min-w-0">
            <p class="text-[10px] font-bold uppercase tracking-wider text-gray-400 leading-none">
              Weekly Meal Map
            </p>
            <div class="flex items-center gap-1.5 flex-wrap mt-1">
              <h2 class="text-sm sm:text-base font-extrabold text-gray-900 capitalize leading-tight">
                {{ selectedDay }}
              </h2>
              <span
                v-if="selectedDay === today"
                class="text-[10px] font-bold uppercase tracking-wider text-[#FF5C1A] bg-orange-50 border border-orange-200/70 px-1.5 py-0.5 rounded-md leading-none"
              >
                Today
              </span>
              <span class="text-[11px] font-semibold text-gray-400 tabular-nums">
                • {{ activeDayMealsCount }}/4 slots
              </span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          <button
            v-if="selectedDay !== today"
            type="button"
            @click="selectDayFromDropdown(today)"
            class="px-2.5 py-1.5 rounded-xl bg-gray-50 border border-gray-200/70 text-[11px] font-bold text-gray-700 hover:border-[#FF5C1A]/60 hover:text-[#FF5C1A] transition-colors cursor-pointer"
          >
            Today
          </button>
          <span class="px-2.5 py-1.5 rounded-xl bg-orange-50/70 border border-orange-100 text-[11px] font-bold text-[#C2410C] tabular-nums">
            {{ totalWeeklyMealsCount }} {{ totalWeeklyMealsCount === 1 ? 'meal' : 'meals' }} / wk
          </span>
        </div>
      </div>

      <!-- 7-Day Grid (All 7 Days Visible Without Scrolling) -->
      <div
        role="tablist"
        aria-label="Weekly meal schedule days"
        class="grid grid-cols-7 gap-1 sm:gap-2"
      >
        <button
          v-for="(day, idx) in daysOfWeek"
          :key="day.value"
          :id="`day-tab-${day.value}`"
          :ref="(el) => setDayTabRef(el, idx)"
          type="button"
          role="tab"
          :aria-selected="selectedDay === day.value"
          :tabindex="selectedDay === day.value ? 0 : -1"
          :aria-label="`${day.shortLabel} (${day.fullLabel})${day.value === today ? ', Today' : ''}, ${getDayMealsCount(day.value)} of 4 meal slots scheduled`"
          @click="selectDayFromDropdown(day.value)"
          @keydown="handleDayTabKeydown($event, idx)"
          class="day-tab min-h-[68px] sm:min-h-[76px] flex flex-col items-center justify-between py-2 px-0.5 sm:px-2 rounded-xl border transition-colors cursor-pointer relative select-none focus-visible:outline-2 focus-visible:outline-[#FF5C1A] focus-visible:outline-offset-2"
          :class="
            selectedDay === day.value
              ? 'bg-[#FF5C1A] text-white border-[#FF5C1A]'
              : day.value === today
                ? 'bg-[#FFF8F4] text-gray-900 border-orange-200/80 hover:border-[#FF5C1A]/60'
                : getDayMealsCount(day.value) > 0
                  ? 'bg-white text-gray-800 border-gray-200/80 hover:border-[#FF5C1A]/50'
                  : 'bg-gray-50/70 text-gray-600 border-gray-100 hover:border-gray-200 hover:bg-gray-50'
          "
        >
          <!-- Day Name + Subtle Today Marker -->
          <span class="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold leading-none">
            <span>{{ day.shortLabel }}</span>
            <span
              v-if="day.value === today"
              class="w-1.5 h-1.5 rounded-full shrink-0"
              :class="selectedDay === day.value ? 'bg-white' : 'bg-[#FF5C1A]'"
              aria-hidden="true"
            ></span>
          </span>

          <!-- 4-Segment Meal Window Indicator (Breakfast / Lunch / Dinner / Night) -->
          <div class="grid grid-cols-4 gap-[2px] w-full max-w-[30px] sm:max-w-[44px]" aria-hidden="true">
            <span
              v-for="slotState in getDaySlotStates(day.value)"
              :key="slotState.key"
              class="h-1.5 rounded-full transition-colors"
              :class="
                selectedDay === day.value
                  ? slotState.filled
                    ? 'bg-white'
                    : 'bg-white/30'
                  : slotState.filled
                    ? slotState.paused
                      ? 'bg-amber-400'
                      : 'bg-[#FF5C1A]'
                    : 'bg-gray-200/90'
              "
            ></span>
          </div>

          <!-- Compact Fraction / Empty Indicator -->
          <span
            class="text-[10px] font-bold leading-none tabular-nums"
            :class="
              selectedDay === day.value
                ? 'text-white/95'
                : getDayMealsCount(day.value) > 0
                  ? 'text-[#C2410C]'
                  : 'text-gray-400'
            "
          >
            {{ getDayMealsCount(day.value) > 0 ? `${getDayMealsCount(day.value)}/4` : '—' }}
          </span>
        </button>
      </div>

      <!-- Compact Selected Day Mapping Summary & Legend -->
      <div class="mt-3 pt-2.5 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div class="flex items-center gap-1.5 flex-wrap min-w-0">
          <template v-if="activeDayFilledSlotLabels.length">
            <span class="text-gray-500 font-medium">Mapped:</span>
            <span
              v-for="slotLabel in activeDayFilledSlotLabels"
              :key="slotLabel"
              class="px-2 py-0.5 rounded-md bg-orange-50 text-[#C2410C] border border-orange-100 font-bold text-[10.5px]"
            >
              {{ slotLabel }}
            </span>
          </template>
          <span v-else class="text-gray-500 font-medium">
            No meals mapped for <span class="capitalize font-semibold text-gray-700">{{ selectedDay }}</span> — tap a slot below
          </span>
        </div>

        <div class="flex items-center gap-2.5 text-[10px] font-semibold text-gray-400 shrink-0" aria-hidden="true">
          <span class="inline-flex items-center gap-1">
            <span class="w-2.5 h-1 rounded-full bg-[#FF5C1A]"></span>
            Set
          </span>
          <span class="inline-flex items-center gap-1">
            <span class="w-2.5 h-1 rounded-full bg-gray-200"></span>
            Open
          </span>
        </div>
      </div>
    </section>

    <!-- Time Slots for Selected Day -->
    <div id="schedule-day-panel" role="tabpanel" :aria-labelledby="`day-tab-${selectedDay}`" class="space-y-4">
      <div class="flex items-center justify-between mb-2 px-1">
        <h3 class="text-base font-bold text-gray-900 capitalize">{{ selectedDay }}'s Schedule</h3>
        <span class="text-xs font-bold text-[#FF5C1A] bg-orange-50 border border-orange-100 px-2.5 py-1 rounded-full tabular-nums">{{ activeDayMealsCount }} Scheduled</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TimeSlotCard 
          v-for="slot in timeSlots" :key="slot.key"
          :timeLabel="slot.label"
          :slotKey="slot.key"
          :day="selectedDay"
          :order="getScheduledOrderForSlot(selectedDay, slot.key)"
          :isPast="isSlotPastOrKickedOff(selectedDay, slot.key, getScheduledOrderForSlot(selectedDay, slot.key))"
          @add="openAddMealModal(selectedDay, slot.key)"
          @edit="openEditMealModal(selectedDay, slot.key, $event)"
          @delete="confirmDelete"
        />
      </div>
    </div>

    <!-- ========================== -->
    <!-- MAIN MULTI-STEP MODAL      -->
    <!-- ========================== -->
    <Teleport to="body">
      <div v-if="showAddModal" class="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-gray-900/45 backdrop-blur-sm p-0 sm:p-4 animate-fade-in overscroll-contain" @click.self="closeModal">
        <div class="bg-white w-full sm:max-w-lg rounded-none sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[100dvh] sm:h-[88dvh] animate-slide-up relative">
          
          <!-- Modal Header -->
          <div class="px-4 pb-3.5 pt-[max(16px,env(safe-area-inset-top))] sm:p-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
            <div>
              <h3 class="font-bold text-gray-900 flex items-center gap-2">
                <button v-if="modalView !== 'vendors'" type="button" @click="goBack" class="w-7 h-7 flex items-center justify-center bg-gray-100 rounded-full text-gray-700 hover:bg-gray-200 transition-colors">
                  <ChevronLeft class="w-4 h-4"/>
                </button>
                <span v-if="modalView === 'vendors'">Select a Vendor</span>
                <span v-else-if="modalView === 'menu'">Build Your Meal</span>
                <span v-else-if="modalView === 'delivery'">Delivery &amp; Trigger Time</span>
                <span v-else>Review &amp; Confirm</span>
              </h3>
              <p class="text-xs sm:text-sm font-semibold text-[#FF5C1A] mt-0.5 capitalize">For {{ activeModalContext?.day }} • {{ activeModalContext?.time }}</p>
            </div>
            <button type="button" aria-label="Close modal" @click="closeModal" class="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full text-gray-600 hover:text-gray-900 hover:bg-gray-200 transition-colors">
              <X class="w-4 h-4"/>
            </button>
          </div>
          
          <!-- Modal Body -->
          <div class="p-3.5 sm:p-5 flex-1 overflow-y-auto overscroll-contain bg-[#FAFAFA]">
            
            <!-- Loading State -->
            <div v-if="modalLoading" class="flex flex-col items-center justify-center py-10 space-y-3">
              <Loader2 class="w-8 h-8 text-parentPrimary animate-spin" />
              <p class="text-sm font-medium text-gray-500">Loading...</p>
            </div>

            <!-- ========== STEP 1: VENDOR SELECTION ========== -->
            <div v-else-if="modalView === 'vendors'" class="space-y-3">
              <div 
                v-for="vendor in vendors" 
                :key="vendor._id"
                @click="selectVendor(vendor)"
                class="bg-white p-4 rounded-2xl  hover:border-parentPrimary/30 hover: cursor-pointer transition-all flex items-center gap-4 group"
              >
                <img :src="vendor.logo || vendor.banner || 'https://via.placeholder.com/150'" class="w-12 h-12 rounded-xl object-cover" />
                <div class="flex-1">
                  <h4 class="font-bold text-gray-900 group-hover:text-parentPrimary transition-colors">{{ vendor.storeName || vendor.businessName || 'Vendor' }}</h4>
                  <p class="text-sm text-gray-500 line-clamp-1">{{ vendor.description || 'Quality meals' }}</p>
                </div>
                <ChevronRight class="w-5 h-5 text-gray-300 group-hover:text-parentPrimary transition-colors"/>
              </div>
              <div v-if="!vendors.length" class="text-center py-10 text-gray-500 text-sm">No active vendors found.</div>
            </div>

            <!-- ========== STEP 2: MENU & PACK SELECTION ========== -->
            <div v-else-if="modalView === 'menu'">
              
              <!-- Menu Packs (from menu_items_api.getPacks) -->
              <div v-if="vendorPacks.length" class="mb-6">
                <h4 class="text-sm font-bold text-gray-900 mb-3 px-1">Meal Combos / Packs</h4>
                <div class="space-y-3">
                  <div 
                    v-for="pack in vendorPacks" 
                    :key="pack._id"
                    class="bg-white p-4 rounded-2xl  transition-all flex items-center gap-3 cursor-pointer hover:border-parentPrimary/30"
                    @click="updatePackQty(pack, 1)"
                  >
                    <div class="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-500 shrink-0">
                      <Package class="w-6 h-6"/>
                    </div>
                    <div class="flex-1 min-w-0">
                      <h4 class="font-bold text-gray-900 text-sm line-clamp-1">{{ pack.name }}</h4>
                      <p class="text-sm text-gray-500 line-clamp-1">{{ pack.description || 'Curated meal pack' }}</p>
                      <p class="font-black text-gray-900 mt-1 text-sm">₦{{ pack.price?.toLocaleString() || 0 }}</p>
                    </div>
                    <div class="flex items-center gap-2 bg-gray-50 rounded-lg p-1   shrink-0" v-if="getPackQty(pack) > 0">
                      <button @click.stop="updatePackQty(pack, -1)" class="w-7 h-7 flex items-center justify-center bg-white rounded  text-gray-600 hover:text-parentPrimary font-bold">-</button>
                      <span class="w-4 text-center text-sm font-bold">{{ getPackQty(pack) }}</span>
                      <button @click.stop="updatePackQty(pack, 1)" class="w-7 h-7 flex items-center justify-center bg-white rounded  text-gray-600 hover:text-parentPrimary font-bold">+</button>
                    </div>
                    <div v-else class="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400  shrink-0">
                      <Plus class="w-4 h-4"/>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Individual Meals -->
              <div v-if="menuItems.length">
                <h4 class="text-sm font-bold text-gray-900 mb-3 px-1">Individual Meals</h4>
                <div class="space-y-3">
                  <div 
                    v-for="item in menuItems" 
                    :key="item._id"
                    class="bg-white p-3 rounded-2xl  transition-all flex items-center gap-3"
                  >
                    <!-- Tappable image to preview -->
                    <img 
                      :src="item.image || (item.images && item.images.length ? item.images[0] : 'https://via.placeholder.com/150')" 
                      class="w-14 h-14 rounded-xl object-cover cursor-pointer ring-2 ring-transparent hover:ring-parentPrimary/30 transition-all shrink-0"
                      @click.stop="openItemPreview(item)" 
                    />
                    <div class="flex-1 min-w-0 cursor-pointer" @click="updateItemQty(item, 1)">
                      <h4 class="font-bold text-gray-900 text-sm line-clamp-1">{{ item.name }}</h4>
                      <p v-if="item.description" class="text-[11px] text-gray-500 line-clamp-1 mt-0.5">{{ item.description }}</p>
                      <div class="flex items-center gap-2 mt-1">
                        <p class="font-black text-gray-900 text-sm">₦{{ (item.pricePerPortion || item.price || 0).toLocaleString() }}</p>
                        <span v-if="item.portionUnit" class="text-[10px] font-bold text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded-full ">per {{ item.portionUnit }}</span>
                      </div>
                    </div>
                    <div class="flex items-center gap-2 bg-gray-50 rounded-lg p-1   shrink-0" v-if="getItemQty(item) > 0">
                      <button @click.stop="updateItemQty(item, -1)" class="w-7 h-7 flex items-center justify-center bg-white rounded  text-gray-600 hover:text-parentPrimary font-bold">-</button>
                      <span class="w-4 text-center text-sm font-bold">{{ getItemQty(item) }}</span>
                      <button @click.stop="updateItemQty(item, 1)" class="w-7 h-7 flex items-center justify-center bg-white rounded  text-gray-600 hover:text-parentPrimary font-bold">+</button>
                    </div>
                    <div v-else @click="updateItemQty(item, 1)" class="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400  cursor-pointer hover:bg-parentPrimary/10 hover:text-parentPrimary transition-colors shrink-0">
                      <Plus class="w-4 h-4"/>
                    </div>
                  </div>
                </div>
              </div>

              <div v-if="!menuItems.length && !vendorPacks.length" class="text-center py-10 text-gray-500 text-sm">No items found for this vendor.</div>
            </div>

            <!-- ========== STEP 3: DELIVERY DETAILS ========== -->
            <div v-else-if="modalView === 'delivery'" style="color-scheme: light;" class="space-y-3">
              <!-- Order Trigger Time -->
              <div class="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-4 space-y-2.5 relative z-30" @keydown.esc="closeTimeDropdowns">
                <div class="flex items-center justify-between gap-2">
                  <div>
                    <h4 class="text-sm font-bold text-gray-900">Time Order Triggers</h4>
                    <p class="text-[11px] text-gray-500 mt-0.5">Exact time Autopilot places this order automatically.</p>
                  </div>
                  <span v-if="exactTime" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF4EE] text-[#FF5C1A] text-xs font-extrabold tabular-nums">
                    <Clock class="w-3 h-3" aria-hidden="true" />
                    {{ exactTime }}
                  </span>
                </div>

                <!-- Click-outside backdrop for time dropdowns -->
                <div v-if="showHourDropdown || showMinuteDropdown" @click="closeTimeDropdowns" class="fixed inset-0 z-40"></div>

                <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 relative z-50">
                  <!-- Custom Hour Dropdown -->
                  <div class="relative">
                    <button
                      type="button"
                      aria-label="Trigger hour"
                      aria-haspopup="listbox"
                      :aria-expanded="showHourDropdown"
                      @click="showHourDropdown = !showHourDropdown; showMinuteDropdown = false"
                      class="w-full flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold text-gray-900 transition-colors cursor-pointer"
                      :class="showHourDropdown ? 'border-[#FF5C1A] bg-[#FFF8F4] ring-2 ring-[#FF5C1A]/15' : 'border-gray-200/70 bg-[#F9FAFB] hover:bg-white hover:border-gray-300'"
                    >
                      <span class="inline-flex items-baseline gap-1.5 truncate">
                        <span :class="selectedHour ? 'text-gray-900 tabular-nums' : 'text-gray-400'">{{ selectedHour || 'Hour' }}</span>
                        <span v-if="selectedHour" class="text-[10.5px] font-semibold text-gray-400">{{ formatHour12(selectedHour) }}</span>
                      </span>
                      <ChevronDown class="w-4 h-4 text-gray-400 shrink-0 transition-transform" :class="{ 'rotate-180 text-[#FF5C1A]': showHourDropdown }" />
                    </button>

                    <div
                      v-if="showHourDropdown"
                      role="listbox"
                      aria-label="Choose trigger hour"
                      class="absolute top-full left-0 w-full min-w-[140px] mt-1.5 bg-white rounded-2xl border border-gray-200/80 shadow-[0_12px_32px_rgba(17,24,39,0.12)] p-1.5 max-h-56 overflow-y-auto z-50"
                    >
                      <button
                        v-for="h in availableHours"
                        :key="h"
                        type="button"
                        role="option"
                        :aria-selected="selectedHour === h"
                        @click="selectedHour = h; showHourDropdown = false"
                        class="w-full px-3 py-2 rounded-xl text-sm font-bold cursor-pointer transition-colors flex items-center justify-between gap-2"
                        :class="selectedHour === h ? 'bg-[#FFF4EE] text-[#FF5C1A]' : 'text-gray-800 hover:bg-gray-50'"
                      >
                        <span class="inline-flex items-baseline gap-2 tabular-nums">
                          <span>{{ h }}</span>
                          <span class="text-[11px] font-semibold" :class="selectedHour === h ? 'text-[#FF5C1A]/80' : 'text-gray-400'">{{ formatHour12(h) }}</span>
                        </span>
                        <Check v-if="selectedHour === h" class="w-3.5 h-3.5 text-[#FF5C1A] shrink-0" />
                      </button>
                    </div>
                  </div>

                  <span class="font-extrabold text-gray-400 text-base select-none">:</span>

                  <!-- Custom Minute Dropdown -->
                  <div class="relative">
                    <button
                      type="button"
                      aria-label="Trigger minute"
                      aria-haspopup="listbox"
                      :aria-expanded="showMinuteDropdown"
                      @click="showMinuteDropdown = !showMinuteDropdown; showHourDropdown = false"
                      class="w-full flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold text-gray-900 transition-colors cursor-pointer"
                      :class="showMinuteDropdown ? 'border-[#FF5C1A] bg-[#FFF8F4] ring-2 ring-[#FF5C1A]/15' : 'border-gray-200/70 bg-[#F9FAFB] hover:bg-white hover:border-gray-300'"
                    >
                      <span class="inline-flex items-baseline gap-1.5 truncate">
                        <span :class="selectedMinute ? 'text-gray-900 tabular-nums' : 'text-gray-400'">{{ selectedMinute || 'Min' }}</span>
                        <span v-if="selectedMinute" class="text-[10.5px] font-semibold text-gray-400">min</span>
                      </span>
                      <ChevronDown class="w-4 h-4 text-gray-400 shrink-0 transition-transform" :class="{ 'rotate-180 text-[#FF5C1A]': showMinuteDropdown }" />
                    </button>

                    <div
                      v-if="showMinuteDropdown"
                      role="listbox"
                      aria-label="Choose trigger minute"
                      class="absolute top-full right-0 w-60 sm:w-64 mt-1.5 bg-white rounded-2xl border border-gray-200/80 shadow-[0_12px_32px_rgba(17,24,39,0.12)] p-2.5 z-50"
                    >
                      <p class="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 px-0.5">Quick Pick</p>
                      <div class="grid grid-cols-4 gap-1.5 pb-2 mb-2 border-b border-gray-100">
                        <button
                          v-for="qm in quickMinutes"
                          :key="`qm-s3-${qm}`"
                          type="button"
                          @click="selectedMinute = qm; showMinuteDropdown = false"
                          class="py-1.5 rounded-lg text-xs font-bold tabular-nums border transition-colors cursor-pointer"
                          :class="selectedMinute === qm ? 'bg-[#FF5C1A] text-white border-[#FF5C1A]' : 'bg-[#F9FAFB] text-gray-700 border-gray-200/70 hover:border-[#FF5C1A]/60 hover:text-[#FF5C1A]'"
                        >
                          :{{ qm }}
                        </button>
                      </div>

                      <p class="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 px-0.5">All Minutes</p>
                      <div class="grid grid-cols-6 gap-1 max-h-40 overflow-y-auto pr-0.5">
                        <button
                          v-for="m in availableMinutes"
                          :key="`m-s3-${m}`"
                          type="button"
                          role="option"
                          :aria-selected="selectedMinute === m"
                          @click="selectedMinute = m; showMinuteDropdown = false"
                          class="py-1.5 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer"
                          :class="selectedMinute === m ? 'bg-[#FF5C1A] text-white' : 'text-gray-700 hover:bg-orange-50 hover:text-[#FF5C1A]'"
                        >
                          {{ m }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Recipient Info -->
              <div class="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-4 space-y-2.5">
                <h4 class="text-sm font-bold text-gray-900">Recipient Info</h4>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label class="block text-[11px] font-bold text-gray-500 mb-1">Full Name</label>
                    <input
                      v-model="recipientName"
                      type="text"
                      placeholder="Full Name"
                      class="w-full bg-[#F9FAFB] focus:bg-white border border-gray-200/70 focus:border-[#FF5C1A] rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-900 outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold text-gray-500 mb-1">Phone Number</label>
                    <input
                      v-model="recipientPhone"
                      type="tel"
                      placeholder="Phone Number"
                      class="w-full bg-[#F9FAFB] focus:bg-white border border-gray-200/70 focus:border-[#FF5C1A] rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-900 outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              <!-- Campus Configured Delivery Points (matches current cart.vue setup) -->
              <div v-if="deliveryLocations.length" class="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-4 space-y-3">
                <div class="flex items-center justify-between gap-2">
                  <label class="text-sm font-bold text-gray-900">Where is it going?</label>
                  <span v-if="rainNow" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200/70 text-[10px] font-bold text-sky-700">
                    <CloudRain class="w-3 h-3" aria-hidden="true" /> Rain surcharge
                  </span>
                </div>

                <!-- Selected Location Trigger -->
                <button
                  type="button"
                  @click="locationPickerOpen = !locationPickerOpen"
                  class="w-full flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors"
                  :class="locationPickerOpen ? 'border-[#FF5C1A] bg-[#FFF9F5]' : 'border-gray-200/70 bg-[#F9FAFB] hover:border-gray-300'"
                >
                  <div class="min-w-0 flex-1">
                    <p v-if="selectedLocation" class="text-sm font-bold text-gray-900 truncate">{{ selectedLocation.label }}</p>
                    <p v-else class="text-sm font-medium text-gray-400">Choose a delivery point</p>
                    <p v-if="selectedLocation?.hint" class="text-[11px] font-medium text-gray-500 truncate mt-0.5">{{ selectedLocation.hint }}</p>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span v-if="selectedLocation" class="text-xs font-extrabold text-[#FF5C1A]">
                      <template v-if="isNegotiatedLocation">From ₦{{ locationFloor.toLocaleString() }}</template>
                      <template v-else>₦{{ (selectedLocation.fee + (rainNow ? Number(deliverySettings?.rainDeliverySurcharge || 0) : 0)).toLocaleString() }}</template>
                    </span>
                    <ChevronDown class="w-4 h-4 text-gray-400 transition-transform" :class="{ 'rotate-180': locationPickerOpen }" />
                  </div>
                </button>

                <!-- Inline Searchable Point List -->
                <div v-if="locationPickerOpen" class="rounded-xl border border-gray-200/70 bg-white overflow-hidden">
                  <div class="p-2 border-b border-gray-100 relative">
                    <Search class="w-4 h-4 text-gray-400 absolute left-4.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      v-model="locationQuery"
                      type="search"
                      placeholder="Search campus points or type your address…"
                      class="w-full bg-[#F9FAFB] border border-gray-200/70 rounded-lg pl-8 pr-8 py-2 text-xs font-medium text-gray-900 outline-none focus:border-[#FF5C1A] focus:bg-white"
                    />
                    <button
                      v-if="locationQuery"
                      type="button"
                      @click="locationQuery = ''"
                      class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    >
                      <X class="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div class="max-h-52 overflow-y-auto divide-y divide-gray-100">
                    <button
                      v-for="location in filteredLocations"
                      :key="location.key"
                      type="button"
                      @click="selectDeliveryLocation(location)"
                      class="w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left hover:bg-gray-50 transition-colors"
                      :class="{ 'bg-[#FFF8F4]': deliveryLocationKey === location.key }"
                    >
                      <div class="min-w-0 flex-1">
                        <p class="text-xs font-bold text-gray-900">{{ location.label }}</p>
                        <p v-if="location.hint" class="text-[10.5px] text-gray-500 leading-snug mt-0.5">{{ location.hint }}</p>
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        <span class="text-xs font-extrabold text-gray-800">
                          ₦{{ (Number(location.fee || 0) + (rainNow ? Number(deliverySettings?.rainDeliverySurcharge || 0) : 0)).toLocaleString() }}
                        </span>
                        <Check v-if="deliveryLocationKey === location.key" class="w-4 h-4 text-[#FF5C1A]" />
                      </div>
                    </button>

                    <button
                      v-if="otherLocation"
                      type="button"
                      @click="chooseOtherDeliveryLocation"
                      class="w-full flex items-center gap-3 px-3 py-2.5 text-left bg-[#FAFAFA] hover:bg-[#FFF8F4] transition-colors"
                    >
                      <div class="w-7 h-7 rounded-lg bg-[#FFF0E6] text-[#FF5C1A] flex items-center justify-center shrink-0">
                        <MapPin class="w-3.5 h-3.5" />
                      </div>
                      <div class="min-w-0 flex-1">
                        <p class="text-xs font-bold text-gray-900">Use another address</p>
                        <p class="text-[10.5px] text-gray-500">Not on the list? Enter an address &amp; propose a rider fee.</p>
                      </div>
                      <ArrowUpRight class="w-4 h-4 text-gray-400 shrink-0" />
                    </button>
                  </div>
                </div>

                <!-- Room / Exact Drop-off Spot (shown for every fixed campus point) -->
                <div v-if="selectedLocation && !isNegotiatedLocation">
                  <label class="block text-[11px] font-bold text-gray-600 mb-1">
                    {{ selectedLocation.roomLabel || 'Room / Block / Exact Drop-off Spot' }}
                    <span v-if="selectedLocation.requiresRoom" class="text-[#FF5C1A]">*</span>
                    <span v-else class="text-gray-400 font-medium">(Optional)</span>
                  </label>
                  <input
                    v-model="deliveryRoom"
                    type="text"
                    :placeholder="selectedLocation.requiresRoom ? `Enter your ${selectedLocation.roomLabel || 'room number'}` : 'e.g. Room 204, front gate, hostel lobby'"
                    class="w-full bg-[#F9FAFB] focus:bg-white border border-gray-200/70 focus:border-[#FF5C1A] rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-900 outline-none transition-colors"
                  />
                </div>

                <!-- Negotiated / Other Custom Address -->
                <div v-if="isNegotiatedLocation" class="space-y-2.5 pt-0.5">
                  <div>
                    <label class="block text-[11px] font-bold text-gray-600 mb-1">Delivery address or landmark</label>
                    <input
                      v-model="specificAddress"
                      type="text"
                      placeholder="e.g. 12 Alubarika Street, off campus"
                      class="w-full bg-[#F9FAFB] focus:bg-white border border-gray-200/70 focus:border-[#FF5C1A] rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-900 outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold text-gray-600 mb-1">Your delivery offer</label>
                    <div class="relative">
                      <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">₦</span>
                      <input
                        v-model.number="proposedDeliveryFee"
                        type="number"
                        :min="locationFloor"
                        class="w-full bg-[#F9FAFB] focus:bg-white border border-gray-200/70 focus:border-[#FF5C1A] rounded-xl px-3 py-2.5 pl-8 text-sm font-bold text-gray-900 outline-none transition-colors"
                      />
                    </div>
                    <p class="mt-1 text-[11px] text-gray-500">
                      Minimum ₦{{ locationFloor.toLocaleString() }} based on current campus configuration.
                    </p>
                  </div>
                </div>

                <!-- Delivery Handover Method -->
                <div>
                  <label class="block text-[11px] font-bold text-gray-600 mb-1.5">Handover Method</label>
                  <div class="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      @click="deliveryMode = 'room_delivery'"
                      class="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition-colors"
                      :class="deliveryMode === 'room_delivery' ? 'border-[#FF5C1A] bg-[#FFF4EE] text-[#FF5C1A]' : 'border-gray-200/70 bg-[#F9FAFB] text-gray-700 hover:border-gray-300'"
                    >
                      <DoorOpen class="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Doorstep / Room</span>
                    </button>
                    <button
                      type="button"
                      @click="deliveryMode = 'dropoff_service'"
                      class="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition-colors"
                      :class="deliveryMode === 'dropoff_service' ? 'border-[#FF5C1A] bg-[#FFF4EE] text-[#FF5C1A]' : 'border-gray-200/70 bg-[#F9FAFB] text-gray-700 hover:border-gray-300'"
                    >
                      <Building class="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Porter / Gate Drop-off</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Generic Zones Fallback (for campuses without named delivery points) -->
              <template v-else>
                <div class="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-4 space-y-2.5">
                  <label class="text-sm font-bold text-gray-900 block">How should it reach you?</label>
                  <div class="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      @click="deliveryMode = 'room_delivery'"
                      class="flex flex-col items-center justify-center p-2.5 rounded-xl border transition-colors"
                      :class="deliveryMode === 'room_delivery' ? 'border-[#FF5C1A] bg-[#FFF4EE]' : 'border-gray-200/70 bg-white hover:border-gray-300'"
                    >
                      <DoorOpen class="w-4 h-4 mb-1" :class="deliveryMode === 'room_delivery' ? 'text-[#FF5C1A]' : 'text-gray-400'" />
                      <span class="text-xs font-bold" :class="deliveryMode === 'room_delivery' ? 'text-[#FF5C1A]' : 'text-gray-900'">{{ handoverRoomLabel }}</span>
                    </button>
                    <button
                      type="button"
                      @click="deliveryMode = 'dropoff_service'"
                      class="flex flex-col items-center justify-center p-2.5 rounded-xl border transition-colors relative"
                      :class="deliveryMode === 'dropoff_service' ? 'border-[#FF5C1A] bg-[#FFF4EE]' : 'border-gray-200/70 bg-white hover:border-gray-300'"
                    >
                      <Building class="w-4 h-4 mb-1" :class="deliveryMode === 'dropoff_service' ? 'text-[#FF5C1A]' : 'text-gray-400'" />
                      <span class="text-xs font-bold" :class="deliveryMode === 'dropoff_service' ? 'text-[#FF5C1A]' : 'text-gray-900'">{{ handoverDropLabel }}</span>
                      <span v-if="dropoffSaving > 0" class="text-[10px] font-bold text-emerald-700 mt-0.5">-₦{{ dropoffSaving }}</span>
                    </button>
                  </div>
                </div>

                <div class="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-4 space-y-2.5">
                  <label class="text-sm font-bold text-gray-900 block">Delivery Zone</label>
                  <div class="space-y-2">
                    <button
                      v-for="z in deliveryZones"
                      :key="z.id"
                      type="button"
                      @click="selectDeliveryZone(z.id)"
                      class="w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-colors"
                      :class="deliveryZone === z.id ? 'border-[#FF5C1A] bg-[#FFF4EE]' : 'border-gray-200/70 bg-white hover:border-gray-300'"
                    >
                      <div class="min-w-0 flex-1">
                        <p class="text-xs font-bold text-gray-900">{{ z.title }}</p>
                        <p class="text-[10.5px] text-gray-500 mt-0.5">{{ z.hint }}</p>
                      </div>
                      <span class="text-xs font-extrabold text-[#FF5C1A] shrink-0">₦{{ effectiveZoneFee(z).toLocaleString() }}</span>
                    </button>
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold text-gray-600 mb-1">Specific Address</label>
                    <input
                      v-model="specificAddress"
                      type="text"
                      :placeholder="deliveryZone === 'outside_school' ? 'e.g. 123 Main Street, Yaba, Lagos' : 'e.g. Block 4 Room 421'"
                      class="w-full bg-[#F9FAFB] focus:bg-white border border-gray-200/70 focus:border-[#FF5C1A] rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-900 outline-none transition-colors"
                    />
                  </div>
                </div>
              </template>

              <!-- Rider & Vendor Notes -->
              <div class="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-4 space-y-3">
                <div>
                  <label class="block text-xs font-bold text-gray-800 mb-1">Delivery Instructions for Rider (Optional)</label>
                  <input
                    v-model="deliveryNotes"
                    type="text"
                    placeholder="e.g. Call when outside the gate, leave with porter"
                    class="w-full bg-[#F9FAFB] focus:bg-white border border-gray-200/70 focus:border-[#FF5C1A] rounded-xl px-3 py-2.5 text-sm font-medium text-gray-900 outline-none transition-colors"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold text-gray-800 mb-1">Note for Vendor (Optional)</label>
                  <textarea
                    v-model="vendorNote"
                    rows="2"
                    placeholder="e.g. Extra spicy, no onions..."
                    class="w-full bg-[#F9FAFB] focus:bg-white border border-gray-200/70 focus:border-[#FF5C1A] rounded-xl px-3 py-2.5 text-sm font-medium text-gray-900 outline-none transition-colors resize-none"
                  ></textarea>
                </div>
              </div>

              <div class="flex items-center gap-2.5 px-1 pb-1">
                <button
                  type="button"
                  @click="saveDeliveryAsDefault = !saveDeliveryAsDefault"
                  class="w-5 h-5 rounded flex items-center justify-center border transition-all cursor-pointer shrink-0"
                  :class="saveDeliveryAsDefault ? 'bg-[#FF5C1A] border-[#FF5C1A]' : 'bg-white border-gray-300'"
                >
                  <Check v-if="saveDeliveryAsDefault" class="h-3.5 w-3.5 text-white" />
                </button>
                <span class="text-xs sm:text-sm text-gray-600 font-medium cursor-pointer" @click="saveDeliveryAsDefault = !saveDeliveryAsDefault">Save this delivery info for next time</span>
              </div>
            </div>

            <!-- ========== STEP 4: REVIEW & CONFIRM ========== -->
            <div v-else-if="modalView === 'confirm'" class="space-y-5">
              
              <!-- Items Summary -->
              <div class="bg-white  rounded-2xl p-4">
                <h4 class="text-sm font-bold text-gray-900 mb-3 border-b border-gray-50 pb-2">Selected Items</h4>
                <div class="space-y-3">
                  <div v-for="pack in selectedPacks" :key="`rp-${pack._id}`" class="flex justify-between items-center">
                    <div class="flex-1 min-w-0">
                      <h5 class="font-bold text-gray-900 text-sm line-clamp-1">{{ pack.name }}</h5>
                      <p class="text-[10px] text-gray-400 font-bold">PACK</p>
                    </div>
                    <div class="flex items-center gap-2 bg-gray-50 rounded-lg p-1   shrink-0">
                      <button @click.stop="updatePackQty(pack, -1)" class="w-7 h-7 flex items-center justify-center bg-white rounded  text-gray-600 hover:text-parentPrimary font-bold">-</button>
                      <span class="w-4 text-center text-sm font-bold">{{ pack.cartQty }}</span>
                      <button @click.stop="updatePackQty(pack, 1)" class="w-7 h-7 flex items-center justify-center bg-white rounded  text-gray-600 hover:text-parentPrimary font-bold">+</button>
                    </div>
                    <span class="font-bold text-gray-900 text-sm ml-3 w-16 text-right shrink-0">₦{{ ((pack.price || 0) * pack.cartQty).toLocaleString() }}</span>
                  </div>
                  <div v-for="item in selectedItems" :key="`ri-${item._id}`" class="flex justify-between items-center">
                    <div class="flex-1 min-w-0">
                      <h5 class="font-bold text-gray-900 text-sm line-clamp-1">{{ item.name }}</h5>
                      <p class="text-[10px] text-gray-400 font-bold">{{ item.portionUnit ? `PER ${item.portionUnit.toUpperCase()}` : 'MEAL' }}</p>
                    </div>
                    <div class="flex items-center gap-2 bg-gray-50 rounded-lg p-1   shrink-0">
                      <button @click.stop="updateItemQty(item, -1)" class="w-7 h-7 flex items-center justify-center bg-white rounded  text-gray-600 hover:text-parentPrimary font-bold">-</button>
                      <span class="w-4 text-center text-sm font-bold">{{ item.cartQty }}</span>
                      <button @click.stop="updateItemQty(item, 1)" class="w-7 h-7 flex items-center justify-center bg-white rounded  text-gray-600 hover:text-parentPrimary font-bold">+</button>
                    </div>
                    <span class="font-bold text-gray-900 text-sm ml-3 w-16 text-right shrink-0">₦{{ ((item.pricePerPortion || item.price || 0) * item.cartQty).toLocaleString() }}</span>
                  </div>
                </div>
              </div>

              <!-- Packaging Selector -->
              <div v-if="vendorPackagingPacks.length > 0" class="bg-white rounded-2xl p-4 relative z-30">
                <h4 class="text-sm font-bold text-gray-900 mb-2">Packaging Type</h4>
                <div class="relative z-30">
                  <div @click="isPackagingDropdownOpen = !isPackagingDropdownOpen" class="w-full bg-gray-50 hover:bg-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 flex justify-between items-center cursor-pointer transition-all">
                    <span :class="selectedPackagingPackName ? 'text-gray-900' : 'text-gray-500'">{{ selectedPackagingPackName || 'Select Packaging' }}</span>
                    <ChevronDown class="w-4 h-4 text-gray-400" />
                  </div>
                  <!-- Dropdown Modal -->
                  <div v-if="isPackagingDropdownOpen" class="absolute top-full left-0 w-full mt-2 bg-white/95 backdrop-blur-xl rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-50/50 py-2 max-h-48 overflow-y-auto z-50">
                    <div v-for="vp in vendorPackagingPacks" :key="vp.name" @click="selectPackaging(vp)" class="px-4 py-3 text-sm font-bold cursor-pointer transition-colors flex justify-between items-center" :class="selectedPackagingPackName === vp.name ? 'text-parentPrimary bg-parentPrimary/5' : 'text-gray-700 hover:bg-gray-50'">
                      <div class="flex items-center gap-2">
                        <span>{{ vp.name }}</span>
                        <Check v-if="selectedPackagingPackName === vp.name" class="w-4 h-4 text-parentPrimary"/>
                      </div>
                      <span>₦{{ vp.price }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div v-if="isPackagingDropdownOpen" @click="isPackagingDropdownOpen = false" class="fixed inset-0 z-20"></div>

              <!-- Exact Time Picker -->
              <div class="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-4 relative z-20" @keydown.esc="closeTimeDropdowns">
                <div class="flex items-center justify-between mb-2.5">
                  <div>
                    <h4 class="text-sm font-bold text-gray-900">Meal Delivery Time</h4>
                    <p class="text-xs text-gray-500 mt-0.5">Pick the exact time we should process this order.</p>
                  </div>
                  <Clock class="w-4 h-4 text-[#FF5C1A]" />
                </div>

                <!-- Backdrop for closing custom dropdowns -->
                <div v-if="showHourDropdown || showMinuteDropdown" @click="closeTimeDropdowns" class="fixed inset-0 z-40"></div>

                <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 mt-2 relative z-50">
                  <!-- Custom Hour Dropdown -->
                  <div class="relative">
                    <button
                      type="button"
                      aria-label="Meal hour"
                      aria-haspopup="listbox"
                      :aria-expanded="showHourDropdown"
                      @click="showHourDropdown = !showHourDropdown; showMinuteDropdown = false"
                      class="w-full flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold text-gray-900 transition-colors cursor-pointer"
                      :class="showHourDropdown ? 'border-[#FF5C1A] bg-[#FFF8F4] ring-2 ring-[#FF5C1A]/15' : 'border-gray-200/70 bg-[#F9FAFB] hover:bg-white hover:border-gray-300'"
                    >
                      <span class="inline-flex items-baseline gap-1.5 truncate">
                        <span :class="selectedHour ? 'text-gray-900 tabular-nums' : 'text-gray-400'">{{ selectedHour || 'Hour' }}</span>
                        <span v-if="selectedHour" class="text-[10.5px] font-semibold text-gray-400">{{ formatHour12(selectedHour) }}</span>
                      </span>
                      <ChevronDown class="w-4 h-4 text-gray-400 shrink-0 transition-transform" :class="{ 'rotate-180 text-[#FF5C1A]': showHourDropdown }" />
                    </button>

                    <div
                      v-if="showHourDropdown"
                      role="listbox"
                      aria-label="Choose meal hour"
                      class="absolute top-full left-0 w-full min-w-[140px] mt-1.5 bg-white rounded-2xl border border-gray-200/80 shadow-[0_12px_32px_rgba(17,24,39,0.12)] p-1.5 max-h-56 overflow-y-auto z-50"
                    >
                      <button
                        v-for="h in availableHours"
                        :key="`h-s4-${h}`"
                        type="button"
                        role="option"
                        :aria-selected="selectedHour === h"
                        @click="selectedHour = h; showHourDropdown = false"
                        class="w-full px-3 py-2 rounded-xl text-sm font-bold cursor-pointer transition-colors flex items-center justify-between gap-2"
                        :class="selectedHour === h ? 'bg-[#FFF4EE] text-[#FF5C1A]' : 'text-gray-800 hover:bg-gray-50'"
                      >
                        <span class="inline-flex items-baseline gap-2 tabular-nums">
                          <span>{{ h }}</span>
                          <span class="text-[11px] font-semibold" :class="selectedHour === h ? 'text-[#FF5C1A]/80' : 'text-gray-400'">{{ formatHour12(h) }}</span>
                        </span>
                        <Check v-if="selectedHour === h" class="w-3.5 h-3.5 text-[#FF5C1A] shrink-0" />
                      </button>
                    </div>
                  </div>

                  <span class="font-extrabold text-gray-400 text-base select-none">:</span>

                  <!-- Custom Minute Dropdown -->
                  <div class="relative">
                    <button
                      type="button"
                      aria-label="Meal minute"
                      aria-haspopup="listbox"
                      :aria-expanded="showMinuteDropdown"
                      @click="showMinuteDropdown = !showMinuteDropdown; showHourDropdown = false"
                      class="w-full flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold text-gray-900 transition-colors cursor-pointer"
                      :class="showMinuteDropdown ? 'border-[#FF5C1A] bg-[#FFF8F4] ring-2 ring-[#FF5C1A]/15' : 'border-gray-200/70 bg-[#F9FAFB] hover:bg-white hover:border-gray-300'"
                    >
                      <span class="inline-flex items-baseline gap-1.5 truncate">
                        <span :class="selectedMinute ? 'text-gray-900 tabular-nums' : 'text-gray-400'">{{ selectedMinute || 'Min' }}</span>
                        <span v-if="selectedMinute" class="text-[10.5px] font-semibold text-gray-400">min</span>
                      </span>
                      <ChevronDown class="w-4 h-4 text-gray-400 shrink-0 transition-transform" :class="{ 'rotate-180 text-[#FF5C1A]': showMinuteDropdown }" />
                    </button>

                    <div
                      v-if="showMinuteDropdown"
                      role="listbox"
                      aria-label="Choose meal minute"
                      class="absolute top-full right-0 w-60 sm:w-64 mt-1.5 bg-white rounded-2xl border border-gray-200/80 shadow-[0_12px_32px_rgba(17,24,39,0.12)] p-2.5 z-50"
                    >
                      <p class="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 px-0.5">Quick Pick</p>
                      <div class="grid grid-cols-4 gap-1.5 pb-2 mb-2 border-b border-gray-100">
                        <button
                          v-for="qm in quickMinutes"
                          :key="`qm-s4-${qm}`"
                          type="button"
                          @click="selectedMinute = qm; showMinuteDropdown = false"
                          class="py-1.5 rounded-lg text-xs font-bold tabular-nums border transition-colors cursor-pointer"
                          :class="selectedMinute === qm ? 'bg-[#FF5C1A] text-white border-[#FF5C1A]' : 'bg-[#F9FAFB] text-gray-700 border-gray-200/70 hover:border-[#FF5C1A]/60 hover:text-[#FF5C1A]'"
                        >
                          :{{ qm }}
                        </button>
                      </div>

                      <p class="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 px-0.5">All Minutes</p>
                      <div class="grid grid-cols-6 gap-1 max-h-40 overflow-y-auto pr-0.5">
                        <button
                          v-for="m in availableMinutes"
                          :key="`m-s4-${m}`"
                          type="button"
                          role="option"
                          :aria-selected="selectedMinute === m"
                          @click="selectedMinute = m; showMinuteDropdown = false"
                          class="py-1.5 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer"
                          :class="selectedMinute === m ? 'bg-[#FF5C1A] text-white' : 'text-gray-700 hover:bg-orange-50 hover:text-[#FF5C1A]'"
                        >
                          {{ m }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Delivery Summary -->
              <div class="bg-white rounded-2xl p-3.5 sm:p-4 border border-gray-100">
                <h4 class="text-sm font-bold text-gray-900 mb-3">Delivery Summary</h4>
                <div class="space-y-2.5 text-sm">
                  <div class="flex justify-between gap-3"><span class="text-gray-500 flex items-center gap-1.5"><Clock class="w-4 h-4"/> Trigger Time</span><span class="font-bold text-[#FF5C1A]">{{ exactTime || 'Not set' }}</span></div>
                  <div class="flex justify-between gap-3"><span class="text-gray-500 flex items-center gap-1.5"><User class="w-4 h-4"/> Recipient</span><span class="font-bold text-gray-900">{{ recipientName || 'Not set' }}</span></div>
                  <div class="flex justify-between gap-3"><span class="text-gray-500 flex items-center gap-1.5"><Phone class="w-4 h-4"/> Phone</span><span class="font-bold text-gray-900">{{ recipientPhone || 'Not set' }}</span></div>
                  <div v-if="selectedLocation" class="flex justify-between gap-3"><span class="text-gray-500 flex items-center gap-1.5"><MapPin class="w-4 h-4"/> Point</span><span class="font-bold text-gray-900 text-right">{{ selectedLocation.label }}</span></div>
                  <div class="flex justify-between gap-3"><span class="text-gray-500 flex items-center gap-1.5"><Navigation class="w-4 h-4"/> Handover</span><span class="font-bold text-gray-900">{{ deliveryMode === 'dropoff_service' ? 'Porter / Gate Drop-off' : 'Doorstep / Room' }}</span></div>
                  <div class="flex justify-between gap-3"><span class="text-gray-500 flex items-center gap-1.5"><Map class="w-4 h-4"/> Address</span><span class="font-bold text-gray-900 text-right max-w-[200px]">{{ specificAddress || 'Not set' }}</span></div>
                </div>
              </div>

              <!-- Price Breakdown -->
              <div class="bg-white  rounded-2xl p-4">
                <div class="flex items-center justify-between text-sm mb-3 text-gray-500">
                  <span class="flex items-center gap-1.5"><Receipt class="w-4 h-4"/> Subtotal</span>
                  <span class="font-bold text-gray-900">₦{{ cartSubtotal.toLocaleString() }}</span>
                </div>
                <div v-if="deliveryFee > 0" class="flex items-center justify-between text-sm mb-3 text-gray-500">
                  <span class="flex items-center gap-1.5"><Truck class="w-4 h-4"/> Delivery</span>
                  <span class="font-bold text-gray-900">₦{{ deliveryFee.toLocaleString() }}</span>
                </div>
                <div v-if="packagingFee > 0" class="flex items-center justify-between text-sm mb-3 text-gray-500">
                  <span class="flex items-center gap-1.5"><Package class="w-4 h-4"/> Packaging Fee</span>
                  <span class="font-bold text-gray-900">₦{{ packagingFee.toLocaleString() }}</span>
                </div>
                <div class="flex items-center justify-between text-sm mb-3 text-gray-500">
                  <span class="flex items-center gap-1.5"><ShieldCheck class="w-4 h-4"/> Service Charge</span>
                  <span class="font-bold text-gray-900">₦{{ serviceFee.toLocaleString() }}</span>
                </div>
                <div class="flex items-center justify-between text-lg mt-4 pt-3 border-t border-gray-100">
                  <span class="font-bold text-gray-900 flex items-center gap-1.5"><Banknote class="w-5 h-5 text-parentPrimary"/> Total per run</span>
                  <span class="font-black text-parentPrimary">₦{{ orderTotal.toLocaleString() }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- ========== STICKY FOOTER BUTTONS ========== -->
          <!-- Menu -> Delivery -->
          <div v-if="modalView === 'menu' && totalCartItems > 0" class="shrink-0 w-full px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] bg-white border-t border-gray-100 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
            <button @click="modalView = 'delivery'" class="w-full bg-parentPrimary hover:bg-parentPrimary/90 text-white font-bold py-3.5 rounded-2xl transition-all flex justify-between items-center px-6">
              <div class="flex items-center gap-2">
                <span class="bg-white/20 px-2 py-0.5 rounded-full text-sm">{{ totalCartItems }}</span>
                <span>Continue</span>
              </div>
              <span>₦{{ cartSubtotal.toLocaleString() }}</span>
            </button>
          </div>

          <!-- Delivery -> Review -->
          <div v-if="modalView === 'delivery'" class="shrink-0 w-full px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] bg-white border-t border-gray-100 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
            <button @click="goToConfirm" :disabled="!canProceedFromDelivery" class="w-full bg-parentPrimary hover:bg-parentPrimary/90 disabled:opacity-40 text-white font-bold py-3.5 rounded-2xl transition-all flex justify-center items-center gap-2">
              <span>Review Automation</span>
              <ChevronRight class="w-4 h-4"/>
            </button>
          </div>

          <!-- Confirm -> Submit -->
          <div v-if="modalView === 'confirm'" class="shrink-0 w-full px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] bg-white border-t border-gray-100 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
            <div class="flex items-start gap-2 mb-3 px-1 text-orange-600 bg-orange-50 p-2 rounded-lg border border-orange-100">
              <Info class="w-4 h-4 shrink-0 mt-0.5" />
              <p class="text-[11px] font-bold leading-tight">Your wallet will be automatically charged ₦{{ orderTotal.toLocaleString() }} on the day of the delivery. Ensure you have sufficient balance.</p>
            </div>
            <button 
              @click="submitAutomation"
              :disabled="isSubmitting || !exactTime || !isTimeValid"
              class="w-full bg-parentPrimary hover:bg-parentPrimary/90 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-parentPrimary/30 flex justify-center items-center gap-2"
            >
              <Loader2 v-if="isSubmitting" class="w-5 h-5 animate-spin" />
              <span v-else>{{ activeModalContext?.editOrderId ? 'Update Automation' : 'Confirm Automation' }} - ₦{{ orderTotal.toLocaleString() }}</span>
            </button>
          </div>

        </div>
      </div>
    </Teleport>

    <!-- ========================== -->
    <!-- ITEM PREVIEW MODAL         -->
    <!-- ========================== -->
    <Teleport to="body">
      <div v-if="previewItem" class="fixed inset-0 z-[110] flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4 animate-fade-in" @click.self="previewItem = null">
        <div class="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden animate-slide-up">
          <img 
            :src="previewItem.image || (previewItem.images && previewItem.images.length ? previewItem.images[0] : 'https://via.placeholder.com/400x300')"
            class="w-full h-48 object-cover"
          />
          <div class="p-5">
            <h3 class="text-lg font-bold text-gray-900 mb-1">{{ previewItem.name }}</h3>
            <p v-if="previewItem.description" class="text-sm text-gray-500 mb-3 leading-relaxed">{{ previewItem.description }}</p>
            <div class="flex items-center gap-3 mb-4">
              <span class="text-xl font-black text-parentPrimary">₦{{ (previewItem.pricePerPortion || previewItem.price || 0).toLocaleString() }}</span>
              <span v-if="previewItem.portionUnit" class="text-sm font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded-full ">per {{ previewItem.portionUnit }}</span>
            </div>
            <div v-if="previewItem.prepTimeMinutes" class="text-sm text-gray-500 mb-4 flex items-center gap-1">
              <Clock class="w-3 h-3"/>
              <span>~{{ previewItem.prepTimeMinutes }} min prep time</span>
            </div>
            <div class="flex gap-3">
              <button @click="previewItem = null" class="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors">Close</button>
              <button @click="addPreviewItemToCart" class="flex-1 py-3 bg-parentPrimary hover:bg-parentPrimary/90 text-white font-bold rounded-xl transition-colors shadow-lg shadow-parentPrimary/20">Add to Meal</button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ========================== -->
    <!-- DELETE CONFIRMATION MODAL  -->
    <!-- ========================== -->
    <Teleport to="body">
      <div v-if="showDeleteModal" class="fixed inset-0 z-[110] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4 animate-fade-in" @click.self="showDeleteModal = false">
        <div class="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 text-center animate-slide-up">
          <div class="w-16 h-16 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 class="w-8 h-8" />
          </div>
          <h3 class="text-xl font-bold text-gray-900 mb-2">Cancel Automation?</h3>
          <p class="text-sm text-gray-500 mb-6">Are you sure you want to cancel this automated meal? This action cannot be undone.</p>
          <div class="flex gap-3">
            <button @click="showDeleteModal = false" class="flex-1 py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors">Keep It</button>
            <button @click="executeDelete" :disabled="isDeleting" class="flex-1 py-3 px-4 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20">
              <Loader2 v-if="isDeleting" class="w-4 h-4 animate-spin" />
              <span v-else>Yes, Cancel</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { Repeat, X, Plus, Clock, Trash2, Store, ChevronRight, ChevronLeft, Loader2, ChevronDown, Package, MapPin, Building, Check, Info, User, Phone, Navigation, Map, Receipt, Truck, ShieldCheck, Banknote, Sparkles, Eye, Flame, CheckCircle2, ExternalLink, Calendar, Pause, Play, Edit2, RotateCcw, SlidersHorizontal, ArrowRight, Search, CloudRain, ArrowUpRight, DoorOpen } from 'lucide-vue-next'
import { orders_api } from '@/api_factory/modules/orders'
import { vendors_api } from '@/api_factory/modules/vendors'
import { menu_items_api } from '@/api_factory/modules/menu-items'
import { auth_api } from '@/api_factory/modules/auth'
import { users_api } from '@/api_factory/modules/users'
import TimeSlotCard from '@/components/automations/TimeSlotCard.vue'
import { useCustomToast } from '@/composables/core/useCustomToast'
import { useConfirmModal } from '@/composables/core/useConfirmModal'
import { getSelectedInstitutionId, useInstitution } from '@/composables/useInstitution'

definePageMeta({ layout: 'student' })

const { showToast } = useCustomToast()
const { confirm } = useConfirmModal()
const { institution: activeInstitution } = useInstitution()
const loading = ref(true)
const orders = ref([])

// Meal Desk Imported Plan & Autopilot Kickoff State
const importedPlan = ref(null)
const isAutopilotActive = ref(true)
const kickoffDate = ref('')
const dismissedSyncedSlots = ref([])

// Helper: format YYYY-MM-DD
const formatDateToISO = (d) => {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Compute calendar day-of-week mapping from Kickoff Start Date
const dayOfWeekMapping = computed(() => {
  if (!kickoffDate.value || !importedPlan.value?.days) return {}
  const mapping = {}
  const [year, month, day] = kickoffDate.value.split('-').map(Number)
  const startDate = new Date(year, month - 1, day)
  
  importedPlan.value.days.forEach((dayPlan, idx) => {
    const curDate = new Date(startDate)
    curDate.setDate(startDate.getDate() + idx)
    const weekday = curDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()
    mapping[weekday] = {
      ...dayPlan,
      calendarDate: curDate,
      dayNumber: idx + 1
    }
  })
  return mapping
})

// Human readable kickoff indicator (e.g. "Tomorrow", "Today", "Mon, Oct 12")
const kickoffLabel = computed(() => {
  if (!kickoffDate.value) return 'Scheduled'
  const todayStr = formatDateToISO(new Date())
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = formatDateToISO(tomorrow)

  if (kickoffDate.value === todayStr) return 'Today'
  if (kickoffDate.value === tomorrowStr) return 'Tomorrow'

  const [year, month, day] = kickoffDate.value.split('-').map(Number)
  const d = new Date(year, month - 1, day)
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
})

// Computed Cycle Duration
const cycleDuration = computed(() => {
  return importedPlan.value?.cycleDays || (importedPlan.value?.days || []).length || 7
})

// Computed Cycle End Date
const calculatedEndDate = computed(() => {
  if (!kickoffDate.value) return `${cycleDuration.value} Days from kickoff`
  const [year, month, day] = kickoffDate.value.split('-').map(Number)
  const end = new Date(year, month - 1, day)
  end.setDate(end.getDate() + (cycleDuration.value - 1))
  return end.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
})

// Next scheduled delivery preview text
const nextDeliveryInfo = computed(() => {
  if (!isAutopilotActive.value) return 'Paused (Not dispatching)'
  if (!kickoffDate.value) return 'Awaiting Kickoff'
  
  const todayStr = formatDateToISO(new Date())
  if (kickoffDate.value === todayStr) {
    return 'Today • 08:30 AM (Breakfast)'
  }
  return `${kickoffLabel.value} • 08:30 AM (Breakfast)`
})

const onKickoffDateChanged = () => {
  if (kickoffDate.value) {
    try {
      localStorage.setItem('errandr_autopilot_kickoff', kickoffDate.value)
    } catch (e) {}
    showToast({ 
      title: 'Kickoff Updated', 
      message: `Autopilot routine will start on ${kickoffLabel.value}`, 
      toastType: 'success' 
    })
  }
}

const setKickoffTomorrow = () => {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  kickoffDate.value = formatDateToISO(tomorrow)
  onKickoffDateChanged()
}

const setKickoffNextMonday = () => {
  const d = new Date()
  // calculate days until next Monday
  const day = d.getDay()
  const daysUntilMonday = ((1 + 7 - day) % 7) || 7
  d.setDate(d.getDate() + daysUntilMonday)
  kickoffDate.value = formatDateToISO(d)
  onKickoffDateChanged()
}

const toggleAutopilotStatus = () => {
  isAutopilotActive.value = !isAutopilotActive.value
  try {
    localStorage.setItem('errandr_autopilot_status', isAutopilotActive.value ? 'active' : 'paused')
  } catch (e) {}
  showToast({
    title: isAutopilotActive.value ? 'Autopilot Resumed' : 'Autopilot Paused',
    message: isAutopilotActive.value 
      ? 'Scheduled campus meal deliveries will run automatically.' 
      : 'Meal deliveries paused until you resume.',
    toastType: isAutopilotActive.value ? 'success' : 'info'
  })
}

const dismissImportedPlan = () => {
  importedPlan.value = null
  try {
    localStorage.removeItem('errandr_autopilot_imported_plan')
  } catch (e) {}
  showToast({ title: 'Dismissed', message: 'Imported meal roadmap hidden', toastType: 'info' })
}

const confirmClearImportedPlan = async () => {
  const confirmed = await confirm({
    title: 'Clear Meal Roadmap?',
    message: 'Are you sure you want to clear your current imported meal plan? You can configure a fresh plan anytime on Meal Desk.',
    confirmText: 'Clear Plan',
    cancelText: 'Keep Plan',
    variant: 'danger'
  })
  if (!confirmed) return
  importedPlan.value = null
  try {
    localStorage.removeItem('errandr_autopilot_imported_plan')
  } catch (e) {}
  showToast({ title: 'Plan Cleared', message: 'Imported meal roadmap cleared. You can restart fresh on Meal Desk.', toastType: 'info' })
}

// Time Slots
const timeSlots = [
  { key: '08:00 AM - 10:00 AM', label: '08:00 AM - 10:00 AM (Breakfast)' },
  { key: '12:00 PM - 02:00 PM', label: '12:00 PM - 02:00 PM (Lunch)' },
  { key: '05:00 PM - 07:00 PM', label: '05:00 PM - 07:00 PM (Dinner)' },
  { key: '08:00 PM - 10:00 PM', label: '08:00 PM - 10:00 PM (Late Night)' },
]

// Modal State
const showAddModal = ref(false)
const showDeleteModal = ref(false)
const orderToDelete = ref(null)
const isDeleting = ref(false)
const modalView = ref('vendors') // 'vendors' | 'menu' | 'delivery' | 'confirm'
const activeModalContext = ref(null)
const modalLoading = ref(false)
const isSubmitting = ref(false)

// Data State
const vendors = ref([])
const menuItems = ref([])
const vendorPacks = ref([])
const selectedVendor = ref(null)

// Mini-Cart State
const selectedItems = ref([])
const selectedPacks = ref([])

// Delivery State (aligned with current cart.vue / campus delivery config)
const recipientName = ref('')
const recipientPhone = ref('')
const deliveryMode = ref('room_delivery')
const deliveryZone = ref('hostel')
const locationType = ref('inside_campus')
const specificAddress = ref('')
const deliveryRoom = ref('')
const deliveryLocationKey = ref('')
const proposedDeliveryFee = ref(0)
const vendorNote = ref('')
const deliveryNotes = ref('')
const saveDeliveryAsDefault = ref(false)
const userProfile = ref(null)

// Campus Delivery Config & Admin Config State
const deliveryLocations = ref([])
const deliverySettings = ref(null)
const rainNow = ref(false)
const locationPickerOpen = ref(false)
const locationQuery = ref('')

const platformBaseFee = ref(0)
const platformConvenienceFee = ref(0)
const platformProcessingFee = ref(0)
const platformRoomDeliveryFee = ref(350)
const platformDropoffServiceFee = ref(300)
const platformHostelDeliveryFee = ref(350)
const platformWithinSchoolFee = ref(450)
const platformOutsideSchoolFee = ref(700)

const campusLocations = computed(() =>
  deliveryLocations.value.filter((loc) => !loc.negotiated && loc.key !== 'other')
)
const otherLocation = computed(() =>
  deliveryLocations.value.find((loc) => loc.negotiated || loc.key === 'other') || null
)
const filteredLocations = computed(() => {
  const term = locationQuery.value.trim().toLowerCase()
  if (!term) return campusLocations.value
  return campusLocations.value.filter((loc) =>
    `${loc.label || ''} ${loc.hint || ''} ${loc.key || ''}`.toLowerCase().includes(term)
  )
})
const selectedLocation = computed(() =>
  deliveryLocations.value.find((loc) => loc.key === deliveryLocationKey.value) || null
)
const isNegotiatedLocation = computed(() => selectedLocation.value?.negotiated === true)
const locationFloor = computed(() => {
  const settings = deliverySettings.value
  const base = Number(settings?.minimumNegotiatedFee ?? 400)
  const rain = rainNow.value ? Number(settings?.rainDeliverySurcharge ?? 50) : 0
  return base + rain
})

const handoverRoomLabel = computed(() =>
  deliveryZone.value === 'hostel' ? 'To your room' : deliveryZone.value === 'within_school' ? 'To your block' : 'To your address'
)
const handoverDropLabel = computed(() =>
  deliveryZone.value === 'hostel' ? 'Hostel reception' : deliveryZone.value === 'within_school' ? 'School gate' : 'Reception'
)
const handoverSavingPerStore = computed(() =>
  Math.max(0, Number(platformRoomDeliveryFee.value || 0) - Number(platformDropoffServiceFee.value || 0))
)
const dropoffSaving = computed(() => handoverSavingPerStore.value)
const deliveryZones = computed(() => [
  { id: 'hostel', title: 'Inside the hostel', hint: 'Within school, delivered inside your hostel building.', fee: platformHostelDeliveryFee.value },
  { id: 'within_school', title: 'Within school, away from the hostel', hint: 'Faculty, another hall, or gate area.', fee: platformWithinSchoolFee.value },
  { id: 'outside_school', title: 'Outside the school environment', hint: 'Anywhere beyond the school gates.', fee: platformOutsideSchoolFee.value }
])
const effectiveZoneFee = (zone) => {
  const discount = deliveryMode.value === 'dropoff_service' ? handoverSavingPerStore.value : 0
  return Math.max(0, Number(zone.fee || 0) - discount)
}
const selectDeliveryZone = (zoneId) => {
  deliveryZone.value = zoneId
  locationType.value = zoneId === 'outside_school' ? 'outside_campus' : 'inside_campus'
}
const syncLocationAddress = () => {
  const location = selectedLocation.value
  if (!location || location.negotiated) return
  const room = String(deliveryRoom.value || '').trim()
  specificAddress.value = `${location.label}${room ? ` · ${room}` : ''}`
}
const selectDeliveryLocation = (location) => {
  deliveryLocationKey.value = location.key
  deliveryZone.value = location.negotiated ? 'outside_school' : 'hostel'
  locationType.value = location.negotiated ? 'outside_campus' : 'inside_campus'
  deliveryMode.value = 'room_delivery'
  if (location.negotiated) {
    proposedDeliveryFee.value = Math.max(Number(proposedDeliveryFee.value) || 0, locationFloor.value)
  } else {
    syncLocationAddress()
  }
  locationPickerOpen.value = false
  locationQuery.value = ''
}
const chooseOtherDeliveryLocation = () => {
  if (!otherLocation.value) return
  const typed = locationQuery.value.trim()
  selectDeliveryLocation(otherLocation.value)
  if (typed) specificAddress.value = typed
}
watch([deliveryLocationKey, deliveryRoom], () => syncLocationAddress())

const canProceedFromDelivery = computed(() => {
  if (!recipientName.value?.trim() || !isTimeValid.value) return false
  if (deliveryLocations.value.length > 0) {
    if (!selectedLocation.value) return false
    if (selectedLocation.value.requiresRoom && !deliveryRoom.value?.trim()) return false
    if (isNegotiatedLocation.value) {
      if (!specificAddress.value?.trim()) return false
      if ((Number(proposedDeliveryFee.value) || 0) < locationFloor.value) return false
    }
    return Boolean(specificAddress.value?.trim())
  }
  return Boolean(specificAddress.value?.trim())
})
const selectedPackagingPackName = ref('')
const isPackagingDropdownOpen = ref(false)

const vendorPackagingPacks = ref([])
const selectedPackagingPack = ref(null)

// Exact Time Custom Picker
const selectedHour = ref('')
const selectedMinute = ref('')
const showHourDropdown = ref(false)
const showMinuteDropdown = ref(false)
const quickMinutes = ['00', '15', '30', '45']

const closeTimeDropdowns = () => {
  showHourDropdown.value = false
  showMinuteDropdown.value = false
}

const formatHour12 = (hourStr) => {
  const num = Number(hourStr)
  if (isNaN(num)) return ''
  const suffix = num >= 12 ? 'PM' : 'AM'
  const h12 = num % 12 || 12
  return `${h12} ${suffix}`
}

const setExactTime = (timeStr, slotWindow = '') => {
  const clean = String(timeStr || '').trim()
  let h = ''
  let m = ''
  if (clean.includes(':')) {
    const [rawH, rawM] = clean.split(':')
    h = String(parseInt(rawH, 10)).padStart(2, '0')
    m = String(parseInt(rawM, 10) || 0).padStart(2, '0')
  }
  if (!h || isNaN(Number(h))) {
    if (slotWindow.includes('08:00 AM')) h = '08'
    else if (slotWindow.includes('12:00 PM')) h = '12'
    else if (slotWindow.includes('05:00 PM')) h = '17'
    else h = '20'
    m = '30'
  }
  selectedHour.value = h
  selectedMinute.value = m || '00'
}

const availableHours = computed(() => {
  if (!activeModalContext.value?.time) return []
  const slot = activeModalContext.value.time
  if (slot.includes('08:00 AM')) return ['08', '09', '10', '11', '12']
  if (slot.includes('12:00 PM')) return ['12', '13', '14']
  if (slot.includes('05:00 PM')) return ['17', '18', '19']
  return ['20', '21', '22']
})

const availableMinutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'))

const exactTime = computed(() => {
  if (selectedHour.value && selectedMinute.value) {
    return `${selectedHour.value}:${selectedMinute.value}`
  }
  return ''
})

const isTimeValid = computed(() => {
  return !!exactTime.value
})

// Item Preview
const previewItem = ref(null)

// Day Selector (Mon-Sun Campus Week)
const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()
const selectedDay = ref(today)
const isDropdownOpen = ref(false)
const dayTabRefs = ref([])

const setDayTabRef = (el, idx) => {
  if (el) dayTabRefs.value[idx] = el
}

const daysOfWeek = computed(() => {
  const days = [
    { value: 'monday', shortLabel: 'Mon', fullLabel: 'Monday' },
    { value: 'tuesday', shortLabel: 'Tue', fullLabel: 'Tuesday' },
    { value: 'wednesday', shortLabel: 'Wed', fullLabel: 'Wednesday' },
    { value: 'thursday', shortLabel: 'Thu', fullLabel: 'Thursday' },
    { value: 'friday', shortLabel: 'Fri', fullLabel: 'Friday' },
    { value: 'saturday', shortLabel: 'Sat', fullLabel: 'Saturday' },
    { value: 'sunday', shortLabel: 'Sun', fullLabel: 'Sunday' }
  ]
  return days
})

const selectDayFromDropdown = (day) => {
  selectedDay.value = day
  isDropdownOpen.value = false
}

const handleDayTabKeydown = (e, idx) => {
  const list = daysOfWeek.value
  let nextIdx = idx
  if (e.key === 'ArrowRight') nextIdx = (idx + 1) % list.length
  else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + list.length) % list.length
  else if (e.key === 'Home') nextIdx = 0
  else if (e.key === 'End') nextIdx = list.length - 1
  else return

  e.preventDefault()
  selectedDay.value = list[nextIdx].value
  dayTabRefs.value[nextIdx]?.focus()
}

const slotShortLabelMap = {
  '08:00 AM - 10:00 AM': 'Breakfast',
  '12:00 PM - 02:00 PM': 'Lunch',
  '05:00 PM - 07:00 PM': 'Dinner',
  '08:00 PM - 10:00 PM': 'Late Night'
}

const getDaySlotStates = (day) => {
  return timeSlots.map((slot) => {
    const order = getScheduledOrderForSlot(day, slot.key)
    return {
      key: slot.key,
      shortLabel: slotShortLabelMap[slot.key] || slot.label,
      filled: Boolean(order),
      paused: order?.status === 'paused'
    }
  })
}

const activeDayFilledSlotLabels = computed(() =>
  getDaySlotStates(selectedDay.value)
    .filter((s) => s.filled)
    .map((s) => s.shortLabel)
)

// ============ DATA FETCHING ============

const fetchOrders = async () => {
  try {
    loading.value = true
    const res = await orders_api.getRecurringOrders()
    const data = res?.data?.data || res?.data || []
    orders.value = Array.isArray(data) ? data : []
  } catch (error) {
    console.error('Failed to fetch recurring orders', error)
    orders.value = []
  } finally {
    loading.value = false
  }
}

const getScheduledOrderForSlot = (day, timeWindow) => {
  // 1. Check if user configured a manual recurring order in database
  for (const order of orders.value) {
    if (order.status === 'active' || order.status === 'paused') {
      const match = order.schedules?.find(s => s.day === day && s.timeWindow === timeWindow)
      if (match) {
        let displayItems = []
        if (order.packs && order.packs.length > 0) displayItems = displayItems.concat(order.packs)
        if (order.menuItems && order.menuItems.length > 0) displayItems = displayItems.concat(order.menuItems)
        if (displayItems.length === 0 && order.items) displayItems = displayItems.concat(order.items)
        return {
          _id: order._id,
          vendor: order.vendor,
          items: displayItems,
          status: order.status,
          total: order.total,
          scheduleId: match._id || match.id,
          exactTime: match.exactTime || '12:00'
        }
      }
    }
  }

  // 2. Feed automatically from Synced Meal Desk Plan into this calendar slot!
  if (importedPlan.value && dayOfWeekMapping.value[day]) {
    const slotKey = `${day}_${timeWindow}`
    if (dismissedSyncedSlots.value.includes(slotKey)) return null

    const dayPlan = dayOfWeekMapping.value[day]
    let mealIndex = -1
    let defaultTime = '08:30'

    if (timeWindow.includes('08:00 AM')) {
      mealIndex = 0 // Breakfast
      defaultTime = '08:30'
    } else if (timeWindow.includes('12:00 PM')) {
      mealIndex = 1 // Lunch
      defaultTime = '12:30'
    } else if (timeWindow.includes('05:00 PM')) {
      mealIndex = (dayPlan.meals && dayPlan.meals.length >= 3) ? 2 : -1 // Dinner
      defaultTime = '18:00'
    }

    if (mealIndex >= 0 && dayPlan.meals && dayPlan.meals[mealIndex]) {
      const m = dayPlan.meals[mealIndex]
      const mealTime = m.preferredTime || m.exactTime || defaultTime
      const mealPortions = Number(m.portions || 1)
      const itemsList = (m.items && m.items.length > 0)
        ? m.items.map(it => ({
            name: it.name,
            quantity: it.portions || mealPortions || 1,
            price: it.price || 0,
            image: it.image
          }))
        : [{
            name: m.mealName || m.name,
            quantity: mealPortions,
            price: m.mealPrice || m.price || 0,
            image: m.image
          }]

      return {
        _id: `synced_${slotKey}`,
        isSyncedFromMealDesk: true,
        vendor: {
          storeName: m.vendorName || m.vendor?.storeName || 'Campus Partner',
          name: m.vendorName || m.vendor?.name || 'Campus Partner',
          _id: m.vendorId || m.vendor?._id
        },
        items: itemsList,
        portions: mealPortions,
        status: isAutopilotActive.value ? 'active' : 'paused',
        total: m.mealPrice || m.price || m.total || 0,
        exactTime: mealTime,
        mealType: m.mealType || m.type,
        nutrition: m.nutrition
      }
    }
  }

  return null
}

const isSlotPastOrKickedOff = (day, timeWindow, order) => {
  if (!order) return false
  if (importedPlan.value && dayOfWeekMapping.value[day]) {
    const dayPlan = dayOfWeekMapping.value[day]
    if (dayPlan.calendarDate) {
      const now = new Date()
      const slotDate = new Date(dayPlan.calendarDate)
      
      const exactTimeStr = order.exactTime || '12:00'
      const [h, m] = exactTimeStr.split(':').map(Number)
      slotDate.setHours(isNaN(h) ? 12 : h, isNaN(m) ? 0 : m, 0, 0)
      
      return now.getTime() > slotDate.getTime()
    }
  }
  return false
}

const getDayMealsCount = (day) => {
  let count = 0
  orders.value.forEach(o => {
    if (o.status === 'active' || o.status === 'paused') {
      count += o.schedules?.filter(s => s.day === day).length || 0
    }
  })

  // Include synced meals count for this day
  if (importedPlan.value && dayOfWeekMapping.value[day]) {
    timeSlots.forEach(slot => {
      // If no manual order exists in this slot, check if synced meal fills it
      const hasManual = orders.value.some(o => 
        (o.status === 'active' || o.status === 'paused') && 
        o.schedules?.some(s => s.day === day && s.timeWindow === slot.key)
      )
      if (!hasManual) {
        const slotKey = `${day}_${slot.key}`
        if (!dismissedSyncedSlots.value.includes(slotKey)) {
          const scheduled = getScheduledOrderForSlot(day, slot.key)
          if (scheduled) count++
        }
      }
    })
  }

  return count
}

const activeDayMealsCount = computed(() => getDayMealsCount(selectedDay.value))

const totalWeeklyMealsCount = computed(() =>
  daysOfWeek.value.reduce((sum, d) => sum + getDayMealsCount(d.value), 0)
)

// ============ MODAL LIFECYCLE ============

const openAddMealModal = async (day, time) => {
  resetModalState()
  activeModalContext.value = { day, time, editOrderId: null }
  setExactTime('', time)
  modalView.value = 'vendors'
  showAddModal.value = true
  
  if (vendors.value.length === 0) {
    modalLoading.value = true
    try {
      const res = await vendors_api.getOnline()
      vendors.value = res.data?.data || res.data || []
    } catch (e) { console.error(e) } finally { modalLoading.value = false }
  }
}

const openEditMealModal = async (day, time, order) => {
  if (isSlotPastOrKickedOff(day, time, order)) {
    showToast({
      title: 'Order Locked',
      message: 'This scheduled meal has already kicked off and cannot be edited.',
      toastType: 'info'
    })
    return
  }

  resetModalState()
  const isSynced = String(order._id).startsWith('synced_')
  activeModalContext.value = { day, time, editOrderId: isSynced ? null : order._id }
  showAddModal.value = true
  modalLoading.value = true

  try {
    if (vendors.value.length === 0) {
      const res = await vendors_api.getOnline()
      vendors.value = res.data?.data || res.data || []
    }

    const vId = order.vendor?._id || order.vendor
    const foundVendor = vendors.value.find(v => v._id === vId)
    if (foundVendor) {
      selectedVendor.value = foundVendor
      modalView.value = 'menu'

      // Load vendor packaging packs
      vendorPackagingPacks.value = (foundVendor.packs || []).filter(p => p.isActive !== false)
      if (vendorPackagingPacks.value.length > 0) {
        selectedPackagingPack.value = vendorPackagingPacks.value[0]
      }

      const [menuRes, packRes] = await Promise.all([
        menu_items_api.getByVendor(vId),
        menu_items_api.getPacks(vId)
      ])
      menuItems.value = menuRes.data?.data || menuRes.data || []
      vendorPacks.value = packRes.data?.data || packRes.data || []

      // Pre-populate cart from existing order
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach(item => {
          if (item.packId) {
            const matchingPack = vendorPacks.value.find(p => p._id === item.packId)
            if (matchingPack) selectedPacks.value.push({ ...matchingPack, cartQty: 1 })
          } else if (item.menuItem) {
            const matchingMenu = menuItems.value.find(m => m._id === (item.menuItem._id || item.menuItem))
            if (matchingMenu) selectedItems.value.push({ ...matchingMenu, cartQty: item.quantity || 1 })
          }
        })
      }

      // Pre-populate delivery from the raw order if available
      const rawOrder = orders.value.find(o => o._id === order._id)
      if (rawOrder) {
        recipientName.value = rawOrder.recipientName || ''
        recipientPhone.value = rawOrder.recipientPhone || ''
        deliveryMode.value = rawOrder.deliveryMode || 'room_delivery'
        deliveryZone.value = rawOrder.deliveryZone || (rawOrder.locationType === 'outside_campus' ? 'outside_school' : 'hostel')
        locationType.value = rawOrder.locationType || 'inside_campus'
        deliveryLocationKey.value = rawOrder.deliveryLocationKey || ''
        deliveryRoom.value = rawOrder.deliveryRoom || ''
        proposedDeliveryFee.value = rawOrder.proposedDeliveryFee || 0
        specificAddress.value = rawOrder.specificAddress || rawOrder.deliveryAddress || ''
        vendorNote.value = rawOrder.vendorNote || ''
        deliveryNotes.value = rawOrder.deliveryNotes || ''
        const scheduleForDay = (rawOrder.schedules || []).find(s => s.day === day)
        setExactTime(scheduleForDay?.exactTime || '', time)
      } else {
        setExactTime(order.exactTime || '', time)
      }
    } else {
      modalView.value = 'vendors'
      setExactTime(order.exactTime || '', time)
    }
  } catch (e) {
    console.error(e)
    modalView.value = 'vendors'
  } finally {
    modalLoading.value = false
  }
}

const resetModalState = () => {
  selectedVendor.value = null
  selectedItems.value = []
  selectedPacks.value = []
  
  if (userProfile.value?.deliveryPreferences) {
    const prefs = userProfile.value.deliveryPreferences
    recipientName.value = prefs.recipientName || (userProfile.value.firstName ? `${userProfile.value.firstName} ${userProfile.value.lastName || ''}` : '')
    recipientPhone.value = prefs.recipientPhone || userProfile.value.phone || ''
    deliveryMode.value = prefs.deliveryMode || 'room_delivery'
    deliveryZone.value = prefs.deliveryZone || (prefs.locationType === 'outside_campus' ? 'outside_school' : 'hostel')
    locationType.value = prefs.locationType || 'inside_campus'
    deliveryLocationKey.value = prefs.deliveryLocationKey || ''
    deliveryRoom.value = prefs.deliveryRoom || ''
    proposedDeliveryFee.value = prefs.proposedDeliveryFee || 0
    specificAddress.value = prefs.specificAddress || ''
  } else {
    recipientName.value = userProfile.value?.firstName ? `${userProfile.value.firstName} ${userProfile.value.lastName || ''}` : ''
    recipientPhone.value = userProfile.value?.phone || ''
    deliveryMode.value = 'room_delivery'
    deliveryZone.value = 'hostel'
    locationType.value = 'inside_campus'
    deliveryLocationKey.value = ''
    deliveryRoom.value = ''
    proposedDeliveryFee.value = 0
    specificAddress.value = ''
  }

  locationPickerOpen.value = false
  locationQuery.value = ''

  vendorNote.value = ''
  deliveryNotes.value = ''
  vendorPackagingPacks.value = []
  selectedPackagingPack.value = null
  selectedPackagingPackName.value = ''
  isPackagingDropdownOpen.value = false
  previewItem.value = null
  saveDeliveryAsDefault.value = false
  closeTimeDropdowns()
  setExactTime('12:30')
}

const closeModal = () => {
  closeTimeDropdowns()
  showAddModal.value = false
  setTimeout(resetModalState, 200)
}

const goBack = () => {
  closeTimeDropdowns()
  if (modalView.value === 'confirm') modalView.value = 'delivery'
  else if (modalView.value === 'delivery') modalView.value = 'menu'
  else if (modalView.value === 'menu') modalView.value = 'vendors'
}

const goToConfirm = () => {
  closeTimeDropdowns()
  // Load packaging options from vendor
  if (selectedVendor.value) {
    vendorPackagingPacks.value = (selectedVendor.value.packs || []).filter(p => p.isActive !== false)
    if (vendorPackagingPacks.value.length > 0 && !selectedPackagingPack.value) {
      selectedPackagingPack.value = vendorPackagingPacks.value[0]
      selectedPackagingPackName.value = vendorPackagingPacks.value[0].name
    }
  }
  modalView.value = 'confirm'
}

// ============ VENDOR SELECTION ============

const selectVendor = async (vendor) => {
  selectedVendor.value = vendor
  modalView.value = 'menu'
  modalLoading.value = true
  selectedItems.value = []
  selectedPacks.value = []

  // Get vendor packaging packs
  vendorPackagingPacks.value = (vendor.packs || []).filter(p => p.isActive !== false)
  if (vendorPackagingPacks.value.length > 0) {
    selectedPackagingPack.value = vendorPackagingPacks.value[0]
  }

  try {
    const [menuRes, packRes] = await Promise.all([
      menu_items_api.getByVendor(vendor._id),
      menu_items_api.getPacks(vendor._id)
    ])
    menuItems.value = menuRes.data?.data || menuRes.data || []
    vendorPacks.value = packRes.data?.data || packRes.data || []
  } catch (e) {
    console.error(e)
    menuItems.value = []
    vendorPacks.value = []
  } finally {
    modalLoading.value = false
  }
}

// ============ CART LOGIC ============

const getItemQty = (item) => {
  const match = selectedItems.value.find(i => i._id === item._id)
  return match ? match.cartQty : 0
}

const getPackQty = (pack) => {
  const match = selectedPacks.value.find(p => p._id === pack._id)
  return match ? match.cartQty : 0
}

const updateItemQty = (item, delta) => {
  const index = selectedItems.value.findIndex(i => i._id === item._id)
  if (index >= 0) {
    const newQty = selectedItems.value[index].cartQty + delta
    if (newQty <= 0) {
      selectedItems.value.splice(index, 1)
      if (totalCartItems.value === 0 && (modalView.value === 'confirm' || modalView.value === 'delivery')) modalView.value = 'menu'
    } else {
      selectedItems.value[index].cartQty = newQty
    }
  } else if (delta > 0) {
    selectedItems.value.push({ ...item, cartQty: 1 })
  }
}

const updatePackQty = (pack, delta) => {
  const index = selectedPacks.value.findIndex(p => p._id === pack._id)
  if (index >= 0) {
    const newQty = selectedPacks.value[index].cartQty + delta
    if (newQty <= 0) {
      selectedPacks.value.splice(index, 1)
      if (totalCartItems.value === 0 && (modalView.value === 'confirm' || modalView.value === 'delivery')) modalView.value = 'menu'
    } else {
      selectedPacks.value[index].cartQty = newQty
    }
  } else if (delta > 0) {
    selectedPacks.value.push({ ...pack, cartQty: 1 })
  }
}

const totalCartItems = computed(() => {
  let count = 0
  selectedItems.value.forEach(i => count += i.cartQty)
  selectedPacks.value.forEach(p => count += p.cartQty)
  return count
})

const cartSubtotal = computed(() => {
  let sum = 0
  selectedItems.value.forEach(i => sum += (i.pricePerPortion || i.price || 0) * i.cartQty)
  selectedPacks.value.forEach(p => sum += (p.price || 0) * p.cartQty)
  return sum
})

// Fee Calculations (matching cart.vue and live campus delivery configuration)
const serviceFee = computed(() => platformConvenienceFee.value + platformProcessingFee.value)
const packagingFee = computed(() => selectedPackagingPack.value?.price || 0)
const deliveryFee = computed(() => {
  const location = selectedLocation.value
  if (location) {
    if (location.negotiated) {
      return Math.max(locationFloor.value, Number(proposedDeliveryFee.value) || 0)
    }
    const rain = rainNow.value ? Number(deliverySettings.value?.rainDeliverySurcharge ?? 0) : 0
    return Number(location.fee || 0) + rain
  }
  const zoneDiscount = deliveryMode.value === 'dropoff_service' ? handoverSavingPerStore.value : 0
  if (deliveryZone.value === 'within_school') return Math.max(0, platformWithinSchoolFee.value - zoneDiscount)
  if (deliveryZone.value === 'outside_school') return Math.max(0, platformOutsideSchoolFee.value - zoneDiscount)
  return Math.max(0, platformHostelDeliveryFee.value - zoneDiscount)
})
const orderTotal = computed(() => cartSubtotal.value + serviceFee.value + packagingFee.value + deliveryFee.value)

const onPackagingSelect = () => {
  const match = vendorPackagingPacks.value.find(p => p.name === selectedPackagingPackName.value)
  selectedPackagingPack.value = match || null
}

const selectPackaging = (vp) => {
  selectedPackagingPackName.value = vp.name
  selectedPackagingPack.value = vp
  isPackagingDropdownOpen.value = false
}

// ============ ITEM PREVIEW ============

const openItemPreview = (item) => {
  previewItem.value = item
}

const addPreviewItemToCart = () => {
  if (previewItem.value) {
    updateItemQty(previewItem.value, 1)
    previewItem.value = null
  }
}

// ============ SUBMISSION ============

const submitAutomation = async () => {
  isSubmitting.value = true
  try {
    const payload = {
      vendor: selectedVendor.value._id,
      schedules: [{
        day: activeModalContext.value.day,
        timeWindow: activeModalContext.value.time,
        exactTime: exactTime.value
      }],
      menuItems: selectedItems.value.map(item => ({
        menuItem: item._id,
        name: item.name,
        price: item.pricePerPortion || item.price || 0,
        quantity: item.cartQty,
        subtotal: (item.pricePerPortion || item.price || 0) * item.cartQty,
        variation: null,
        selectedModifiers: [],
        selectedAddOns: []
      })),
      packs: selectedPacks.value.map(pack => ({
        packId: pack._id,
        name: pack.name,
        items: pack.items?.map(pi => ({
           product: pi.product?._id || pi.product,
           name: pi.name,
           price: pi.price,
           image: pi.image,
           quantity: (pi.quantity || 1) * pack.cartQty,
           subtotal: (pi.price || 0) * (pi.quantity || 1) * pack.cartQty
        })) || []
      })),
      subtotal: cartSubtotal.value,
      serviceFee: serviceFee.value,
      packagingFee: packagingFee.value,
      deliveryFee: deliveryFee.value,
      total: orderTotal.value,
      paymentMethod: 'wallet',
      deliveryOption: 'use_an_errander',
      deliveryMode: deliveryMode.value,
      deliveryZone: deliveryZone.value,
      locationType: locationType.value,
      deliveryLocationKey: selectedLocation.value ? selectedLocation.value.key : undefined,
      deliveryLocationLabel: selectedLocation.value ? selectedLocation.value.label : undefined,
      deliveryRoom: deliveryRoom.value || undefined,
      deliveryPricing: isNegotiatedLocation.value ? 'negotiated' : 'zone',
      proposedDeliveryFee: isNegotiatedLocation.value ? deliveryFee.value : undefined,
      recipientName: recipientName.value,
      recipientPhone: recipientPhone.value,
      specificAddress: specificAddress.value,
      deliveryAddress: specificAddress.value,
      vendorNote: vendorNote.value,
      deliveryNotes: deliveryNotes.value || undefined,
    }
    
    if (saveDeliveryAsDefault.value) {
      users_api.updateProfile({
        deliveryPreferences: {
          recipientName: recipientName.value,
          recipientPhone: recipientPhone.value,
          deliveryMode: deliveryMode.value,
          deliveryZone: deliveryZone.value,
          locationType: locationType.value,
          deliveryLocationKey: deliveryLocationKey.value || undefined,
          deliveryRoom: deliveryRoom.value || undefined,
          proposedDeliveryFee: isNegotiatedLocation.value ? deliveryFee.value : undefined,
          specificAddress: specificAddress.value,
        }
      }).catch(err => console.error('Failed to save delivery preferences', err))
    }

    if (activeModalContext.value.editOrderId) {
      await orders_api.updateRecurringOrder(activeModalContext.value.editOrderId, payload)
      showToast({ title: 'Success', message: 'Meal automation updated!', toastType: 'success' })
    } else {
      await orders_api.createRecurringOrder(payload)
      showToast({ title: 'Success', message: 'Meal automation created!', toastType: 'success' })
    }
    
    closeModal()
    fetchOrders()
  } catch (e) {
    console.error('Failed to create/update automation', e)
    showToast({ title: 'Error', message: 'Could not complete automation request', toastType: 'error' })
  } finally {
    isSubmitting.value = false
  }
}

// ============ DELETE ============

const confirmDelete = (orderId) => {
  if (selectedDay.value && String(orderId).startsWith('synced_')) {
    const slotKey = String(orderId).replace('synced_', '')
    const isPast = isSlotPastOrKickedOff(selectedDay.value, slotKey, { _id: orderId })
    if (isPast) {
      showToast({ title: 'Order Locked', message: 'Past orders that have kicked off cannot be removed.', toastType: 'info' })
      return
    }
  }
  orderToDelete.value = orderId
  showDeleteModal.value = true
}

const executeDelete = async () => {
  if (!orderToDelete.value) return
  isDeleting.value = true
  try {
    if (String(orderToDelete.value).startsWith('synced_')) {
      const slotKey = String(orderToDelete.value).replace('synced_', '')
      if (!dismissedSyncedSlots.value.includes(slotKey)) {
        dismissedSyncedSlots.value.push(slotKey)
        try {
          localStorage.setItem('errandr_autopilot_dismissed_slots', JSON.stringify(dismissedSyncedSlots.value))
        } catch (e) {}
      }
      showToast({ title: 'Removed', message: 'Meal removed from this routine slot', toastType: 'info' })
      showDeleteModal.value = false
      return
    }

    await orders_api.cancelRecurringOrder(orderToDelete.value)
    orders.value = orders.value.filter(o => o._id !== orderToDelete.value)
    showToast({ title: 'Success', message: 'Meal automation cancelled', toastType: 'success' })
    showDeleteModal.value = false
  } catch (e) {
    console.error(e)
    showToast({ title: 'Error', message: 'Failed to cancel automation', toastType: 'error' })
  } finally {
    isDeleting.value = false
    orderToDelete.value = null
  }
}

const fetchUserProfile = async () => {
  try {
    const res = await auth_api.getProfile()
    userProfile.value = res.data?.data || res.data || null
  } catch (error) {
    console.error('Failed to fetch user profile', error)
  }
}

const fetchPlatformSettings = async () => {
  try {
    const res = await orders_api.getCustomErrandSettings()
    if (res?.data) {
      const data = res.data.data || res.data
      platformBaseFee.value = data.baseFee ?? 350
      platformConvenienceFee.value = data.convenienceFee ?? data.platformFee ?? 100
      platformProcessingFee.value = data.platformProcessingFee ?? 0
      platformRoomDeliveryFee.value = data.roomDeliveryFee ?? 350
      platformDropoffServiceFee.value = data.dropoffServiceFee ?? 300
      platformHostelDeliveryFee.value = data.hostelDeliveryFee ?? platformRoomDeliveryFee.value
      platformWithinSchoolFee.value = data.withinSchoolFee ?? 450
      platformOutsideSchoolFee.value = data.outsideSchoolFee ?? 700
    }

    try {
      const storedCampus = (() => {
        if (typeof window === 'undefined') return ''
        try {
          return JSON.parse(localStorage.getItem('errandr_institution') || 'null')?.institution?._id || ''
        } catch {
          return ''
        }
      })()
      const profileInstitution = userProfile.value?.institution?._id || userProfile.value?.institution || ''
      const institutionId =
        activeInstitution.value?._id ||
        storedCampus ||
        getSelectedInstitutionId() ||
        (typeof profileInstitution === 'string' ? profileInstitution : '') ||
        undefined
      const deliveryRes = await orders_api.getDeliveryConfig(institutionId)
      const config = deliveryRes?.data
      if (config?.locations?.length) {
        deliveryLocations.value = config.locations
        deliverySettings.value = config.settings
        rainNow.value = config.rain?.rain === true
        platformConvenienceFee.value =
          Number(config.settings?.serviceCharge ?? platformConvenienceFee.value) +
          (rainNow.value ? Number(config.settings?.rainServiceSurcharge ?? 0) : 0)
        platformProcessingFee.value = 0
      }
    } catch (e) {
      console.warn('Campus delivery config unavailable, keeping zone pricing:', e)
    }
  } catch (error) {
    console.error('Failed to fetch platform settings', error)
    platformBaseFee.value = 350
    platformConvenienceFee.value = 100
  }
}

onMounted(async () => {
  fetchOrders()
  await fetchUserProfile()
  fetchPlatformSettings()

  try {
    // 1. Load imported plan
    const saved = localStorage.getItem('errandr_autopilot_imported_plan')
    if (saved) {
      importedPlan.value = JSON.parse(saved)
    }

    // 2. Load autopilot status (active vs paused)
    const savedStatus = localStorage.getItem('errandr_autopilot_status')
    if (savedStatus) {
      isAutopilotActive.value = savedStatus !== 'paused'
    }

    // 3. Load dismissed slots
    const savedDismissed = localStorage.getItem('errandr_autopilot_dismissed_slots')
    if (savedDismissed) {
      dismissedSyncedSlots.value = JSON.parse(savedDismissed)
    }

    // 4. Load kickoff date (defaults to tomorrow if not set)
    const savedKickoff = localStorage.getItem('errandr_autopilot_kickoff')
    if (savedKickoff) {
      kickoffDate.value = savedKickoff
    } else {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      kickoffDate.value = formatDateToISO(tomorrow)
      localStorage.setItem('errandr_autopilot_kickoff', kickoffDate.value)
    }

    // 5. If we have a kickoff date, select that day of week by default so student sees the kickoff day immediately!
    if (kickoffDate.value) {
      const [y, m, d] = kickoffDate.value.split('-').map(Number)
      const kDate = new Date(y, m - 1, d)
      const kWeekday = kDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()
      if (kWeekday) {
        selectedDay.value = kWeekday
      }
    }
  } catch (e) {
    console.error('Failed to load autopilot configuration', e)
  }
})
</script>

<style scoped>
@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.animate-slide-up {
  animation: slideUp 0.3s ease-out forwards;
}

.day-tab[aria-selected="true"]::after {
  content: "";
  position: absolute;
  inset: auto 12px 3px;
  border-block-end: 2px solid currentColor;
  border-radius: 999px;
  opacity: 0.9;
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
