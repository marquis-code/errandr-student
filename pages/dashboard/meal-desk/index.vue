<template>
  <div class="meal-page">
    <main class="meal-shell">
      <!-- Page header -->
      <header class="meal-head">
        <div>
          <p class="meal-eyebrow">Meal Autopilot</p>
          <h1>Build your week.</h1>
          <p class="meal-sub">Set your budget once. We build a week of real campus meals around it.</p>
        </div>
        <div class="meal-head-actions">
          <button type="button" class="wallet-chip" @click="openFundWalletModal()">
            <Wallet class="h-4 w-4" />
            <span>
              <small>Wallet</small>
              <b>₦{{ (balance || 0).toLocaleString() }}</b>
            </span>
            <span class="wallet-add">Fund</span>
          </button>
          <button type="button" class="quiet-btn" @click="confirmResetConfiguration">
            <RotateCcw class="h-3.5 w-3.5" />
            Start over
          </button>
        </div>
      </header>

      <div class="meal-layout">
        <!-- Setup -->
        <aside class="setup-card">
          <div class="card-title">
            <div>
              <h2>Plan settings</h2>
              <p>Keep it simple. Change anything later.</p>
            </div>
            <span class="step-pill">1</span>
          </div>

          <div class="setup-field">
            <label>Budget for this cycle</label>
            <div class="money-input">
              <span>₦</span>
              <input v-model="formattedBudget" type="text" inputmode="numeric" placeholder="20,000" />
            </div>
            <p class="field-note" :class="{ short: walletShortfall > 0 }">
              <template v-if="walletShortfall > 0">
                Wallet has ₦{{ (balance || 0).toLocaleString() }}. Top up ₦{{ walletShortfall.toLocaleString() }} to cover this budget.
                <button type="button" @click="showFundWalletModal = true">Top up</button>
              </template>
              <template v-else>
                Wallet covers this budget.
              </template>
            </p>
          </div>

          <div class="setup-field">
            <label>Cycle length</label>
            <div class="segmented">
              <button
                v-for="d in [3, 5, 7, 14]"
                :key="d"
                type="button"
                :class="{ active: cycleDays === d }"
                @click="setCycleDays(d)"
              >
                {{ d }} days
              </button>
            </div>
          </div>

          <div class="setup-field">
            <label>Meals per day</label>
            <div class="segmented">
              <button
                v-for="n in [1, 2, 3]"
                :key="n"
                type="button"
                :class="{ active: mealsPerDay === n }"
                @click="mealsPerDay = n"
              >
                {{ n }} {{ n === 1 ? 'meal' : 'meals' }}
              </button>
            </div>
          </div>

          <div class="setup-field">
            <label>Preferences</label>

            <button type="button" class="pref-row" @click="showMedicalModal = true">
              <span class="pref-icon"><HeartPulse class="h-4 w-4" /></span>
              <span class="pref-copy">
                <b>Medical & diet</b>
                <small>{{ activeMedicalSummary }}</small>
              </span>
              <ChevronRight class="h-4 w-4 text-gray-300" />
            </button>

            <button type="button" class="pref-row" @click="showVendorsModal = true">
              <span class="pref-icon"><Store class="h-4 w-4" /></span>
              <span class="pref-copy">
                <b>Preferred vendors</b>
                <small>{{ selectedVendors.length ? `${selectedVendors.length} selected` : 'All campus vendors' }}</small>
              </span>
              <ChevronRight class="h-4 w-4 text-gray-300" />
            </button>

            <div class="pref-toggle">
              <div>
                <b>Allow custom errands</b>
                <small>Off-menu local fallback</small>
              </div>
              <button type="button" class="switch" :class="{ on: allowCustomErrands }" @click="allowCustomErrands = !allowCustomErrands">
                <span />
              </button>
            </div>

            <div class="pref-toggle">
              <div>
                <b>Include drinks</b>
                <small>Add water or a chilled drink</small>
              </div>
              <button type="button" class="switch" :class="{ on: includeDrinks }" @click="includeDrinks = !includeDrinks">
                <span />
              </button>
            </div>
          </div>

          <button type="button" class="primary-btn" :disabled="isGenerating || budget <= 0" @click="generatePlan">
            <Loader2 v-if="isGenerating" class="h-4 w-4 animate-spin" />
            <Zap v-else class="h-4 w-4" />
            {{ isGenerating ? 'Building your plan…' : 'Generate meal plan' }}
          </button>
        </aside>

        <!-- Plan -->
        <section class="plan-area">
          <header class="plan-head">
            <div>
              <p class="meal-eyebrow">Your plan</p>
              <h2>This week, handled.</h2>
            </div>
            <div v-if="generatedPlan" class="plan-head-actions">
              <span class="option-count">Option {{ currentIterationIndex + 1 }} of {{ iterations.length || 1 }}</span>
              <button type="button" class="icon-btn" :disabled="currentIterationIndex === 0" @click="prevIteration">
                <ChevronLeft class="h-4 w-4" />
              </button>
              <button type="button" class="icon-btn" :disabled="currentIterationIndex >= iterations.length - 1" @click="nextIteration">
                <ChevronRight class="h-4 w-4" />
              </button>
              <button type="button" class="quiet-btn" :disabled="isGenerating" @click="spinAgain">
                <RefreshCcw class="h-3.5 w-3.5" :class="{ 'animate-spin': isGenerating }" />
                Try another
              </button>
            </div>
          </header>

          <!-- Loading -->
          <div v-if="isGenerating" class="loading-card">
            <span class="loading-icon"><ChefHat class="h-6 w-6" /></span>
            <h3>Building a plan around your budget…</h3>
            <p>Checking real campus menus, prices and your preferences.</p>
            <div class="loading-lines"><i /><i /><i /></div>
          </div>

          <!-- Empty -->
          <div v-else-if="!generatedPlan" class="empty-plan">
            <span class="empty-icon"><ChefHat class="h-6 w-6" /></span>
            <p class="meal-eyebrow">Nothing generated yet</p>
            <h3>One plan. A week of meals.</h3>
            <p class="empty-sub">We use real menu items and prices, then fit them to your budget. No fake discounts, no guessing.</p>
            <div class="estimate">
              <span>Estimated per meal</span>
              <b>₦{{ perMealCost.toLocaleString() }}</b>
            </div>
            <button type="button" class="primary-btn" :disabled="budget <= 0" @click="generatePlan">
              <Zap class="h-4 w-4" /> Build my plan
            </button>
          </div>

          <!-- Generated plan -->
          <template v-else>
            <div class="summary-card">
              <div class="summary-top">
                <div>
                  <p class="summary-label">Plan total</p>
                  <p class="summary-total">₦{{ (generatedPlan.totalCost || 0).toLocaleString() }}</p>
                  <p class="summary-sub">{{ generatedPlan.days?.length || cycleDays }} days · {{ mealsPerDay }} meals a day · budget ₦{{ budget.toLocaleString() }}</p>
                </div>
                <span class="budget-status" :class="budgetDeficit > 0 ? 'over' : 'within'">
                  {{ budgetDeficit > 0 ? `₦${budgetDeficit.toLocaleString()} over budget` : 'Within budget' }}
                </span>
              </div>

              <div class="summary-metrics">
                <div><span>Food</span><b>₦{{ Number(generatedPlan.foodSubtotal || 0).toLocaleString() }}</b></div>
                <div><span>Packs</span><b>₦{{ Number(generatedPlan.packagingTotal || 0).toLocaleString() }}</b></div>
                <div><span>Delivery</span><b>₦{{ Number(generatedPlan.deliveryTotal || 0).toLocaleString() }}</b></div>
                <div><span>Service</span><b>₦{{ Number(generatedPlan.serviceTotal || 0).toLocaleString() }}</b></div>
              </div>

              <div v-if="budgetDeficit > 0" class="inline-warning">
                <AlertTriangle class="h-4 w-4" />
                <span>Your wallet or budget needs ₦{{ budgetDeficit.toLocaleString() }} more for this plan.</span>
                <button type="button" @click="openFundWalletModal(budgetDeficit)">Fund wallet</button>
              </div>
              <p v-else-if="healthNote" class="health-note">
                <Sparkles class="h-3.5 w-3.5" /> {{ healthNote }}
              </p>
            </div>

            <div v-if="hasAnyPastDays" class="lock-note">
              <Lock class="h-3.5 w-3.5" /> Past and dispatched days are locked. Future days can still be edited.
            </div>

            <div :key="roadmapRefreshKey" class="days">
              <article v-for="(day, index) in (generatedPlan.days || [])" :key="day.id || ('day-' + index)" class="day-card">
                <header>
                  <div class="day-title">
                    <span class="day-num">{{ day.day || index + 1 }}</span>
                    <div>
                      <h3>Day {{ day.day || index + 1 }}</h3>
                      <p>{{ day.meals?.length || 0 }} meals · ₦{{ (day.totalCost || day.dailyCost || 0).toLocaleString() }}</p>
                    </div>
                  </div>
                  <div class="day-actions">
                    <span v-if="isDayPastOrKickedOff(day.day || index + 1)" class="locked-pill"><Lock class="h-3 w-3" /> Locked</span>
                    <template v-else>
                      <button type="button" class="icon-btn" title="Edit day" @click="openEditMeal(day, index, day.meals[0], 0)">
                        <Edit2 class="h-3.5 w-3.5" />
                      </button>
                      <button type="button" class="icon-btn danger" title="Delete day" @click="deleteEntireDay(index)">
                        <Trash2 class="h-3.5 w-3.5" />
                      </button>
                    </template>
                  </div>
                </header>

                <div v-if="!day.meals || day.meals.length === 0" class="empty-day">No meals scheduled for this day.</div>

                <div v-else class="meal-list">
                  <div
                    v-for="(meal, mIndex) in day.meals"
                    :key="meal.id || ('meal-' + index + '-' + mIndex)"
                    class="meal-row"
                    @click="openMealBreakdown(meal, day.day || index + 1)"
                  >
                    <span class="meal-type">{{ meal.type === 'breakfast' || mIndex === 0 ? 'BF' : meal.type === 'lunch' || mIndex === 1 ? 'LU' : 'DI' }}</span>
                    <div class="meal-copy">
                      <b>{{ meal.name }}</b>
                      <small>
                        <Store class="h-3 w-3" /> {{ meal.source }}
                        <span>·</span>
                        <Clock class="h-3 w-3" /> {{ formatDisplayTime(meal.preferredTime || (mIndex === 0 ? '08:30' : mIndex === 1 ? '12:30' : '18:30')) }}
                      </small>
                    </div>
                    <span class="meal-price">₦{{ (meal.price || meal.estimatedCost || 0).toLocaleString() }}</span>
                    <div v-if="!isDayPastOrKickedOff(day.day || index + 1)" class="meal-actions" @click.stop>
                      <button type="button" class="icon-btn" @click="openEditMeal(day, index, meal, mIndex)"><Edit2 class="h-3.5 w-3.5" /></button>
                      <button type="button" class="icon-btn danger" @click="deleteMealFromDay(index, mIndex)"><Trash2 class="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                </div>
              </article>
            </div>

            <button type="button" class="autopilot-btn" @click="pushToAutopilot">
              <Repeat class="h-4 w-4" /> Push to Meal Autopilot
            </button>
          </template>
        </section>
      </div>
    </main>

    <!-- ========================================== -->
    <!-- PREFERRED VENDORS MODAL (FULL SCREEN MOBILE) -->
    <!-- ========================================== -->
    <div 
      v-if="showVendorsModal" 
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
    >
      <div class="bg-white w-full h-full sm:h-auto sm:max-h-[88vh] sm:max-w-2xl sm:rounded-[28px] rounded-none flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        <!-- Sticky Header -->
        <div class="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white">
          <div>
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center text-[#FF5C1A]">
                <Store class="w-4 h-4" />
              </div>
              <h3 class="text-xl font-black text-gray-900">Preferred Vendors</h3>
            </div>
            <p class="text-xs text-gray-500 font-medium mt-1">
              Select which campus dining spots to include in your meal plans
            </p>
          </div>
          <button 
            @click="showVendorsModal = false" 
            class="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors active:scale-95"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Search & Filter Controls -->
        <div class="px-5 sm:px-6 pt-4 pb-3 border-b border-gray-100 bg-[#FDFCFB] shrink-0 space-y-3">
          <div class="relative">
            <Search class="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              v-model="vendorSearchQuery"
              placeholder="Search vendors by name or category..." 
              class="w-full bg-white border border-[#E7E2DA] rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF5C1A]/20 focus:border-[#FF5C1A] transition-all"
            />
            <button 
              v-if="vendorSearchQuery" 
              @click="vendorSearchQuery = ''"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
            >
              Clear
            </button>
          </div>

          <div class="flex items-center justify-between text-xs">
            <div class="flex items-center gap-2">
              <span class="font-bold text-gray-600">
                {{ selectedVendors.length }} of {{ allVendors.length }} selected
              </span>
              <span v-if="selectedVendors.length === 0" class="text-gray-400 font-medium">
                (Default: All vendors)
              </span>
            </div>
            <div class="flex items-center gap-3">
              <button 
                @click="selectAllVendors" 
                class="font-bold text-[#FF5C1A] hover:text-[#e6511a] active:scale-95 transition-transform"
              >
                Select All
              </button>
              <span class="text-gray-300">|</span>
              <button 
                @click="clearAllVendors" 
                class="font-bold text-gray-500 hover:text-gray-700 active:scale-95 transition-transform"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>

        <!-- Scrollable Vendor Cards List -->
        <div class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3">
          <div v-if="filteredVendors.length === 0" class="text-center py-12 text-gray-400">
            <Store class="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p class="font-bold text-gray-600">No vendors found</p>
            <p class="text-xs text-gray-400">Try adjusting your search query</p>
          </div>

          <div 
            v-else 
            class="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <div 
              v-for="v in filteredVendors" 
              :key="v._id"
              @click="toggleVendor(v._id)"
              :class="[
                'p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group select-none active:scale-[0.99]',
                isVendorSelected(v._id)
                  ? 'bg-orange-50/50 border-[#FF5C1A] shadow-sm ring-1 ring-[#FF5C1A]'
                  : 'bg-white border-[#E7E2DA] hover:border-gray-300 hover:bg-gray-50/50'
              ]"
            >
              <div class="flex items-center gap-3 min-w-0">
                <!-- Vendor Logo / Avatar -->
                <div class="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shrink-0 flex items-center justify-center relative">
                  <img 
                    v-if="v.logo || v.image || v.banner" 
                    :src="v.logo || v.image || v.banner" 
                    class="w-full h-full object-cover" 
                    :alt="v.storeName" 
                  />
                  <span 
                    v-else 
                    class="text-base font-black text-gray-500 uppercase"
                  >
                    {{ v.storeName?.slice(0, 2) || 'VN' }}
                  </span>
                </div>

                <div class="min-w-0">
                  <h4 class="text-sm font-bold text-gray-900 truncate group-hover:text-[#FF5C1A] transition-colors">
                    {{ v.storeName }}
                  </h4>
                  <div class="flex items-center gap-1.5 flex-wrap mt-0.5">
                    <span class="text-[10px] font-bold px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md truncate max-w-[110px]">
                      {{ v.category || 'Food' }}
                    </span>
                    <span 
                      v-if="v.isInsideCampus" 
                      class="text-[9px] font-black px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded-md"
                    >
                      On Campus
                    </span>
                  </div>
                </div>
              </div>

              <!-- Selection Indicator (Brand Colored Tick) -->
              <div 
                :class="[
                  'w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all border',
                  isVendorSelected(v._id)
                    ? 'bg-[#FF5C1A] border-[#FF5C1A] text-white shadow-sm shadow-orange-500/25'
                    : 'border-gray-300 bg-white group-hover:border-gray-400'
                ]"
              >
                <Check v-if="isVendorSelected(v._id)" class="w-3.5 h-3.5 stroke-[3]" />
              </div>
            </div>
          </div>
        </div>

        <!-- Sticky Footer -->
        <div class="p-4 sm:p-6 border-t border-gray-100 bg-white shrink-0 flex items-center justify-between gap-4 shadow-lg">
          <p class="text-xs text-gray-500 font-medium hidden sm:block">
            {{ selectedVendors.length ? `${selectedVendors.length} vendors prioritized` : 'Using all approved campus vendors' }}
          </p>
          <button 
            @click="showVendorsModal = false" 
            class="w-full sm:w-auto sm:min-w-[180px] bg-gray-900 text-white font-bold py-3.5 px-6 rounded-xl hover:bg-gray-800 active:scale-95 transition-all text-sm shadow-md"
          >
            Save Preferences ({{ selectedVendors.length }})
          </button>
        </div>
      </div>
    </div>

    <!-- ================================================== -->
    <!-- MEDICAL & DIET CONSTRAINTS MODAL (FULL SCREEN MOBILE) -->
    <!-- ================================================== -->
    <div 
      v-if="showMedicalModal" 
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
    >
      <div class="bg-white w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-2xl sm:rounded-[28px] rounded-none flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        <!-- Sticky Header -->
        <div class="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white">
          <div>
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600">
                <HeartPulse class="w-4 h-4" />
              </div>
              <h3 class="text-xl font-black text-gray-900">Medical & Diet Constraints</h3>
            </div>
            <p class="text-xs text-gray-500 font-medium mt-1">
              Personalize safety filters, dietary requirements, and foods to avoid
            </p>
          </div>
          <button 
            @click="showMedicalModal = false" 
            class="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors active:scale-95"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Scrollable Body -->
        <div class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          
          <!-- Medical Conditions Section -->
          <div>
            <div class="flex items-center justify-between mb-3">
              <label class="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck class="w-4 h-4 text-rose-500" /> Medical Conditions
              </label>
              <span class="text-[11px] text-gray-400 font-medium">Select all that apply</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div 
                v-for="cond in medicalOptions" 
                :key="cond.id"
                @click="toggleCondition(cond.name)"
                :class="[
                  'p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group select-none active:scale-[0.99]',
                  medicalConditions.includes(cond.name)
                    ? 'bg-orange-50/50 border-[#FF5C1A] shadow-sm ring-1 ring-[#FF5C1A]'
                    : 'bg-white border-[#E7E2DA] hover:border-gray-300 hover:bg-gray-50/50'
                ]"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div 
                    :class="[
                      'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                      medicalConditions.includes(cond.name) ? 'bg-orange-100 text-[#FF5C1A]' : 'bg-gray-100 text-gray-500'
                    ]"
                  >
                    <component :is="cond.icon" class="w-4 h-4" />
                  </div>
                  <div class="min-w-0">
                    <p class="text-xs font-bold text-gray-900 truncate">{{ cond.name }}</p>
                    <p class="text-[10px] text-gray-500 font-medium mt-0.5">{{ cond.rule }}</p>
                  </div>
                </div>

                <div 
                  :class="[
                    'w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all border',
                    medicalConditions.includes(cond.name)
                      ? 'bg-[#FF5C1A] border-[#FF5C1A] text-white shadow-sm shadow-orange-500/25'
                      : 'border-gray-300 bg-white group-hover:border-gray-400'
                  ]"
                >
                  <Check v-if="medicalConditions.includes(cond.name)" class="w-3 h-3 stroke-[3]" />
                </div>
              </div>
            </div>
          </div>

          <!-- Dietary Lifestyles Section -->
          <div>
            <div class="flex items-center justify-between mb-3">
              <label class="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles class="w-4 h-4 text-orange-500" /> Dietary Goals & Lifestyles
              </label>
              <span class="text-[11px] text-gray-400 font-medium">Nutritional preferences</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div 
                v-for="goal in lifestyleOptions" 
                :key="goal.id"
                @click="toggleCondition(goal.name)"
                :class="[
                  'p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group select-none active:scale-[0.99]',
                  medicalConditions.includes(goal.name)
                    ? 'bg-orange-50/50 border-orange-400 shadow-sm ring-1 ring-orange-400'
                    : 'bg-white border-[#E7E2DA] hover:border-gray-300 hover:bg-gray-50/50'
                ]"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div 
                    :class="[
                      'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                      medicalConditions.includes(goal.name) ? 'bg-orange-100 text-[#FF5C1A]' : 'bg-gray-100 text-gray-500'
                    ]"
                  >
                    <component :is="goal.icon" class="w-4 h-4" />
                  </div>
                  <div class="min-w-0">
                    <p class="text-xs font-bold text-gray-900 truncate">{{ goal.name }}</p>
                    <p class="text-[10px] text-gray-500 font-medium mt-0.5">{{ goal.rule }}</p>
                  </div>
                </div>

                <div 
                  :class="[
                    'w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all border',
                    medicalConditions.includes(goal.name)
                      ? 'bg-[#FF5C1A] border-[#FF5C1A] text-white'
                      : 'border-gray-300 bg-white group-hover:border-gray-400'
                  ]"
                >
                  <Check v-if="medicalConditions.includes(goal.name)" class="w-3 h-3 stroke-[3]" />
                </div>
              </div>
            </div>
          </div>

          <!-- Common Dislikes & Allergens -->
          <div>
            <label class="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <AlertCircle class="w-4 h-4 text-amber-500" /> Dislikes & Foods to Avoid
            </label>
            <p class="text-xs text-gray-500 font-medium mb-3">
              Tap any common food aversion to exclude it from your iterations:
            </p>

            <div class="flex flex-wrap gap-2 mb-4">
              <button 
                v-for="chip in commonDislikeChips" 
                :key="chip"
                @click="toggleDislikeChip(chip)"
                :class="[
                  'px-3 py-1.5 rounded-full text-xs font-bold transition-all border flex items-center gap-1.5 active:scale-95',
                  dislikesList.includes(chip)
                    ? 'bg-[#FF5C1A] text-white border-[#FF5C1A] shadow-sm shadow-orange-500/20'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                ]"
              >
                <span>{{ chip }}</span>
                <span v-if="dislikesList.includes(chip)" class="text-white/80 font-black">×</span>
              </button>
            </div>

            <!-- Custom text input for extra dislikes -->
            <div class="space-y-1.5">
              <span class="text-[11px] font-bold text-gray-500">Other custom dislikes (comma separated):</span>
              <input 
                type="text" 
                v-model="customDislikesText" 
                placeholder="e.g. Scent leaf, Snails, Bitter leaf"
                class="w-full bg-[#FDFCFB] border border-[#E7E2DA] rounded-xl p-3 text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
              />
            </div>
          </div>

        </div>

        <!-- Sticky Footer -->
        <div class="p-4 sm:p-6 border-t border-gray-100 bg-white shrink-0 flex items-center justify-between gap-4 shadow-lg">
          <p class="text-xs text-gray-500 font-medium hidden sm:block">
            {{ medicalConditions.length }} constraints & {{ allDislikesCombined.length }} excluded foods
          </p>
          <button 
            @click="showMedicalModal = false" 
            class="w-full sm:w-auto sm:min-w-[180px] bg-gray-900 text-white font-bold py-3.5 px-6 rounded-xl hover:bg-gray-800 active:scale-95 transition-all text-sm shadow-md"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>

    <!-- ================================================== -->
    <!-- MEAL BREAKDOWN PREVIEW MODAL (FULL SCREEN MOBILE) -->
    <!-- ================================================== -->
    <div 
      v-if="showBreakdownModal && selectedMealForBreakdown" 
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
    >
      <div class="bg-white w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-xl sm:rounded-[28px] rounded-none flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        <!-- Header -->
        <div class="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-orange-50 text-[#FF5C1A] border border-orange-200">
                {{ selectedMealForBreakdown.type || 'Meal' }}
              </span>
              <span class="text-xs font-bold text-gray-400">Day {{ selectedDayForBreakdown }}</span>
            </div>
            <h3 class="text-xl font-black text-gray-900 mt-1 truncate max-w-sm">
              {{ selectedMealForBreakdown.name }}
            </h3>
          </div>
          <button 
            @click="showBreakdownModal = false" 
            class="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors active:scale-95"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Scrollable Breakdown Content -->
        <div class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          
          <!-- Vendor & Pricing Header Pill -->
          <div class="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex items-center justify-between gap-4">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-12 h-12 rounded-xl overflow-hidden bg-white border border-gray-200 shrink-0 flex items-center justify-center">
                <img 
                  v-if="selectedMealForBreakdown.logo" 
                  :src="selectedMealForBreakdown.logo" 
                  class="w-full h-full object-cover" 
                  alt="Vendor" 
                />
                <Store v-else class="w-6 h-6 text-gray-400" />
              </div>
              <div class="min-w-0">
                <p class="text-sm font-black text-gray-900 truncate">{{ selectedMealForBreakdown.source }}</p>
                <p class="text-xs text-gray-500 font-medium">Campus Dining Vendor</p>
              </div>
            </div>
            <div class="text-right shrink-0">
              <span class="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Est. Cost</span>
              <span class="text-lg font-black text-gray-900">₦{{ (selectedMealForBreakdown.price || 0).toLocaleString() }}</span>
            </div>
          </div>

          <!-- What Makes Up This Meal -->
          <div>
            <div class="flex items-center justify-between mb-3">
              <h4 class="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                <Utensils class="w-4 h-4 text-[#FF5C1A]" /> What Makes Up This Meal
              </h4>
              <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Portion & Price Breakdown
              </span>
            </div>

            <div class="space-y-2.5">
              <div 
                v-for="(item, idx) in mealBreakdownItems" 
                :key="idx" 
                class="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 bg-[#FDFCFB] hover:border-gray-200 transition-all"
                :class="item.category === 'Packaging' ? 'bg-amber-50/50 border-amber-200/60' : ''"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div 
                    class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0"
                    :class="item.category === 'Packaging' ? 'bg-amber-100 text-amber-800' : 'bg-orange-100/60 text-[#FF5C1A]'"
                  >
                    {{ idx + 1 }}
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <p class="text-xs font-bold text-gray-900 truncate">{{ item.name }}</p>
                      <span v-if="item.category === 'Packaging'" class="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 uppercase">Packaging</span>
                      <span v-else-if="item.portion" class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
                        {{ item.portion }}
                      </span>
                    </div>
                    <p class="text-[10px] text-gray-400 font-medium mt-0.5">
                      {{ item.category }} <span v-if="item.calories && item.calories > 0">• ~{{ item.calories }} kcal</span>
                    </p>
                  </div>
                </div>
                <div class="flex items-center gap-3 shrink-0 ml-3">
                  <!-- Portion counter for food dishes -->
                  <div v-if="item.category !== 'Packaging' && !isDayPastOrKickedOff(selectedDayForBreakdown)" class="flex items-center gap-1 bg-white rounded-lg p-0.5 border border-gray-200 shadow-2xs">
                    <button 
                      type="button" 
                      @click="decrementItemPortion(idx)" 
                      :disabled="(item.portions || 1) <= 1"
                      class="w-6 h-6 flex items-center justify-center bg-gray-50 hover:bg-orange-50 hover:text-[#FF5C1A] text-gray-700 disabled:opacity-30 disabled:hover:text-gray-700 font-bold text-xs rounded transition-colors"
                      title="Decrease portion"
                    >
                      -
                    </button>
                    <span class="w-5 text-center text-xs font-bold text-gray-900">{{ item.portions || 1 }}</span>
                    <button 
                      type="button" 
                      @click="incrementItemPortion(idx)" 
                      :disabled="(item.portions || 1) >= 5"
                      class="w-6 h-6 flex items-center justify-center bg-gray-50 hover:bg-orange-50 hover:text-[#FF5C1A] text-gray-700 disabled:opacity-30 font-bold text-xs rounded transition-colors"
                      title="Increase portion"
                    >
                      +
                    </button>
                  </div>
                  <span class="text-xs font-black min-w-[50px] text-right" :class="item.category === 'Packaging' ? 'text-amber-800' : 'text-gray-900'">
                    ₦{{ Number(item.price || 0).toLocaleString() }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Meal Price Composition Summary -->
            <div class="mt-3.5 p-3.5 rounded-xl bg-orange-50/50 border border-orange-100 flex items-center justify-between">
              <div>
                <p class="text-[11px] font-bold text-gray-900">Total Meal Price Composition</p>
                <p class="text-[10px] text-gray-500">Calculated directly from vendor portions + takeaway packaging</p>
              </div>
              <div class="text-right">
                <span class="text-base font-black text-[#FF5C1A]">₦{{ (selectedMealForBreakdown.price || 0).toLocaleString() }}</span>
              </div>
            </div>
          </div>

          <!-- Nutritional & Macro Profile -->
          <div>
            <div class="flex items-center justify-between mb-3">
              <h4 class="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                <Activity class="w-4 h-4 text-emerald-500" /> Macronutrient Profile
              </h4>
              <span class="text-xs font-black text-[#FF5C1A] bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                🔥 ~{{ mealNutrition.calories }} Total Calories
              </span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div class="bg-blue-50/70 border border-blue-100 rounded-xl p-3 text-center">
                <p class="text-[10px] font-bold text-blue-600 uppercase">Protein</p>
                <p class="text-base font-black text-blue-900 mt-0.5">{{ mealNutrition.protein }}g</p>
              </div>
              <div class="bg-amber-50/70 border border-amber-100 rounded-xl p-3 text-center">
                <p class="text-[10px] font-bold text-amber-600 uppercase">Carbohydrates</p>
                <p class="text-base font-black text-amber-900 mt-0.5">{{ mealNutrition.carbs }}g</p>
              </div>
              <div class="bg-rose-50/70 border border-rose-100 rounded-xl p-3 text-center">
                <p class="text-[10px] font-bold text-rose-600 uppercase">Fats</p>
                <p class="text-base font-black text-rose-900 mt-0.5">{{ mealNutrition.fats }}g</p>
              </div>
              <div class="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3 text-center">
                <p class="text-[10px] font-bold text-emerald-600 uppercase">Fiber</p>
                <p class="text-base font-black text-emerald-900 mt-0.5">{{ mealNutrition.fiber }}g</p>
              </div>
            </div>
          </div>

          <!-- Student Nutritional Benefit Insight -->
          <div class="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4">
            <div class="flex items-center gap-2 text-indigo-900 font-bold text-xs mb-1">
              <Sparkles class="w-3.5 h-3.5 text-indigo-600" /> Nutritional Benefit
            </div>
            <p class="text-xs text-indigo-800 font-medium leading-relaxed">
              {{ mealNutrition.benefit }}
            </p>
          </div>

        </div>

        <!-- Sticky Footer -->
        <div class="p-4 sm:p-6 border-t border-gray-100 bg-white shrink-0 flex items-center justify-between gap-3">
          <button 
            v-if="!isDayPastOrKickedOff(selectedDayForBreakdown)"
            @click="deleteMealFromBreakdown"
            class="bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold py-3.5 px-4 rounded-xl border border-rose-200 active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 shadow-2xs"
            title="Delete this meal from roadmap"
          >
            <Trash2 class="w-3.5 h-3.5" /> Delete Meal
          </button>
          <button 
            @click="triggerEditFromBreakdown" 
            class="flex-1 bg-gray-100 text-gray-800 font-bold py-3.5 px-4 rounded-xl hover:bg-gray-200 active:scale-95 transition-all text-xs flex items-center justify-center gap-2"
          >
            <Edit2 class="w-3.5 h-3.5" /> Edit This Meal
          </button>
          <button 
            @click="showBreakdownModal = false" 
            class="flex-1 bg-gray-900 text-white font-bold py-3.5 px-4 rounded-xl hover:bg-gray-800 active:scale-95 transition-all text-xs"
          >
            Done
          </button>
        </div>

      </div>
    </div>

    <!-- ================================================== -->
    <!-- EDIT MEAL / ITERATION MODAL (FULL SCREEN MOBILE)   -->
    <!-- ================================================== -->
    <div 
      v-if="showEditModal" 
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
    >
      <div class="bg-white w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-2xl sm:rounded-[28px] rounded-none flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        <!-- Sticky Header -->
        <div class="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-orange-50 text-[#FF5C1A] border border-orange-200">
                Day {{ editingDayNumber }} • {{ editingMeal?.type || 'Meal' }}
              </span>
            </div>
            <h3 class="text-xl font-black text-gray-900 mt-1">
              Edit & Swap Meal
            </h3>
            <p class="text-xs text-gray-500 font-medium">
              Choose an alternative dish from your vendors or enter a custom request
            </p>
          </div>
          <button 
            @click="showEditModal = false" 
            class="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors active:scale-95"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Mode Tabs -->
        <div class="px-5 sm:px-6 pt-3 pb-2 border-b border-gray-100 bg-[#FDFCFB] flex gap-2 shrink-0">
          <button 
            @click="editingMode = 'swap'"
            :class="[
              'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
              editingMode === 'swap' 
                ? 'bg-gray-900 text-white shadow-sm' 
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            ]"
          >
            <Store class="w-3.5 h-3.5" /> Swap Vendor Dishes
          </button>
          <button 
            @click="editingMode = 'custom'"
            :class="[
              'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
              editingMode === 'custom' 
                ? 'bg-gray-900 text-white shadow-sm' 
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            ]"
          >
            <Edit2 class="w-3.5 h-3.5" /> Custom Dish Input
          </button>
        </div>

        <!-- Scrollable Body -->
        <div class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          
          <!-- Mode 1: Swap From Vendor Items -->
          <div v-if="editingMode === 'swap'" class="space-y-4">
            <div class="relative">
              <Search class="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                v-model="editItemSearchQuery"
                placeholder="Search vendor menu items..." 
                class="w-full bg-[#FDFCFB] border border-[#E7E2DA] rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF5C1A]/20 focus:border-[#FF5C1A] transition-all"
              />
            </div>

            <p class="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Tap a dish to swap into Day {{ editingDayNumber }}:
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
              <div 
                v-for="item in filteredAvailableItems" 
                :key="item._id"
                @click="selectSwapItem(item)"
                :class="[
                  'p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group active:scale-[0.99]',
                  selectedSwapItem?._id === item._id 
                    ? 'bg-orange-50/50 border-[#FF5C1A] ring-1 ring-[#FF5C1A] shadow-sm' 
                    : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
                ]"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-10 h-10 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shrink-0 flex items-center justify-center">
                    <img 
                      v-if="item.image || item.vendor?.logo" 
                      :src="item.image || item.vendor?.logo" 
                      class="w-full h-full object-cover" 
                      alt="dish" 
                    />
                    <Store v-else class="w-4 h-4 text-gray-400" />
                  </div>
                  <div class="min-w-0">
                    <p class="text-xs font-bold text-gray-900 truncate group-hover:text-[#FF5C1A] transition-colors">
                      {{ item.name }}
                    </p>
                    <p class="text-[10px] text-gray-500 font-medium truncate mt-0.5">
                      {{ item.vendor?.storeName || 'Campus Vendor' }}
                    </p>
                  </div>
                </div>

                <div class="text-right shrink-0">
                  <span class="text-xs font-black text-gray-900 block">₦{{ (item.price || 0).toLocaleString() }}</span>
                  <span 
                    v-if="selectedSwapItem?._id === item._id" 
                    class="text-[9px] font-bold text-[#FF5C1A]"
                  >
                    Selected
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Mode 2: Custom Dish Input -->
          <div v-else class="space-y-4">
            <div>
              <label class="text-xs font-bold text-gray-700 block mb-1.5">Meal / Dish Name</label>
              <input 
                type="text" 
                v-model="customEditName"
                placeholder="e.g. Asun Rice & Fried Plantain"
                class="w-full bg-[#FDFCFB] border border-[#E7E2DA] rounded-xl p-3 text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#FF5C1A]/20 focus:border-[#FF5C1A]"
              />
            </div>

            <div>
              <label class="text-xs font-bold text-gray-700 block mb-1.5">Estimated Price (₦)</label>
              <input 
                type="number" 
                v-model.number="customEditPrice"
                placeholder="2000"
                class="w-full bg-[#FDFCFB] border border-[#E7E2DA] rounded-xl p-3 text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#FF5C1A]/20 focus:border-[#FF5C1A]"
              />
            </div>

            <div>
              <label class="text-xs font-bold text-gray-700 block mb-1.5">Vendor or Request Source</label>
              <input 
                type="text" 
                v-model="customEditVendor"
                placeholder="e.g. Tasty Delight or Mama-put Special"
                class="w-full bg-[#FDFCFB] border border-[#E7E2DA] rounded-xl p-3 text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#FF5C1A]/20 focus:border-[#FF5C1A]"
              />
            </div>
          </div>

          <!-- Desired Portions & Preferred Time Settings -->
          <div class="mt-4 pt-4 border-t border-gray-100 space-y-3.5">
            <!-- Portions Selector -->
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label class="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <Utensils class="w-3.5 h-3.5 text-[#FF5C1A]" /> Desired Portions
                </label>
                <span class="text-xs font-black text-[#FF5C1A]">{{ editMealPortions }} {{ editMealPortions === 1 ? 'Portion' : 'Portions' }}</span>
              </div>
              <div class="grid grid-cols-4 gap-1.5">
                <button 
                  v-for="p in [1, 2, 3, 4]" 
                  :key="p"
                  type="button"
                  @click="editMealPortions = p"
                  :class="[
                    'py-2 rounded-xl text-xs font-bold transition-all border text-center',
                    editMealPortions === p 
                      ? 'bg-gray-900 text-white border-gray-900 shadow-sm' 
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  ]"
                >
                  {{ p }} {{ p === 1 ? 'portion' : 'portions' }}
                </button>
              </div>
            </div>

            <!-- Preferred Delivery Time -->
            <div>
              <label class="text-xs font-bold text-gray-700 block mb-1.5 flex items-center gap-1.5">
                <Clock class="w-3.5 h-3.5 text-[#FF5C1A]" /> Preferred Delivery Time
              </label>
              <input 
                type="time" 
                v-model="editMealPreferredTime"
                class="w-full bg-[#FDFCFB] border border-[#E7E2DA] rounded-xl px-3 py-2.5 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#FF5C1A]/20 focus:border-[#FF5C1A]"
              />
            </div>
          </div>

        </div>

        <!-- Sticky Footer -->
        <div class="p-4 sm:p-6 border-t border-gray-100 bg-white shrink-0 flex items-center justify-between gap-3 shadow-lg">
          <button 
            type="button"
            @click="deleteCurrentEditingMeal"
            class="bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold py-3.5 px-4 rounded-xl border border-rose-200 active:scale-95 transition-all text-xs flex items-center gap-1.5 shadow-2xs"
            title="Delete this meal from roadmap"
          >
            <Trash2 class="w-3.5 h-3.5" /> Delete Meal
          </button>
          <div class="text-right flex-1 min-w-0 pr-2">
            <p class="text-xs font-bold text-gray-900 truncate">
              New Meal Cost: 
              <span class="text-[#FF5C1A]">₦{{ (currentPreviewPrice || 0).toLocaleString() }}</span>
            </p>
            <p class="text-[10px] text-gray-400 font-medium truncate">Budget and nutrition will re-evaluate on save</p>
          </div>
          <button 
            @click="saveMealEdit" 
            class="bg-gray-900 text-white font-bold py-3.5 px-5 sm:px-6 rounded-xl hover:bg-gray-800 active:scale-95 transition-all text-xs shadow-md shrink-0"
          >
            Save & Recalculate Roadmap
          </button>
        </div>

      </div>
    </div>

    <!-- ============================================ -->
    <!-- WALLET FUNDING MODAL (In-Page, No Redirection) -->
    <!-- ============================================ -->
    <div
      v-if="showFundWalletModal"
      class="fixed inset-0 z-[1000000] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      @click.self="showFundWalletModal = false"
    >
      <div class="w-full max-h-[92dvh] max-w-md overflow-y-auto rounded-t-3xl border border-gray-100 bg-white shadow-2xl animate-in slide-in-from-bottom-4 duration-200 sm:max-h-[90dvh] sm:rounded-3xl sm:zoom-in-95">
        <!-- Modal Header -->
        <div class="relative border-b border-gray-100 bg-white p-5 pr-14">
          <button
            @click="showFundWalletModal = false"
            class="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-900 active:scale-95"
          >
            <X class="h-4 w-4" />
          </button>
          <div class="flex items-center gap-3">
            <div class="grid h-10 w-10 place-items-center rounded-xl bg-orange-50 text-[#FF5C1A]">
              <Wallet class="h-5 w-5" />
            </div>
            <div>
              <h3 class="text-base font-black tracking-tight text-gray-900">Fund your wallet</h3>
              <p class="text-[11px] font-medium text-gray-500">Top up without leaving MealDesk.</p>
            </div>
          </div>

          <div class="mt-4 flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-3 py-2.5">
            <div>
              <span class="block text-[9px] font-bold uppercase tracking-wider text-gray-400">Current balance</span>
              <span class="mt-0.5 block text-sm font-black text-gray-900">₦{{ (balance || 0).toLocaleString() }}</span>
            </div>
            <div v-if="budgetDeficit > 0" class="text-right">
              <span class="block text-[9px] font-bold uppercase tracking-wider text-rose-400">Plan deficit</span>
              <span class="mt-0.5 block text-[11px] font-black text-rose-600">+₦{{ budgetDeficit.toLocaleString() }}</span>
            </div>
          </div>
        </div>

        <!-- Method Switcher Tabs -->
        <div class="grid grid-cols-2 p-1.5 m-5 bg-gray-100 rounded-2xl gap-1">
          <button 
            type="button"
            @click="activeFundMethod = 'paystack'"
            :class="[
              'py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5',
              activeFundMethod === 'paystack'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            ]"
          >
            <CreditCard class="w-3.5 h-3.5 text-[#FF5C1A]" />
            Paystack / Card
          </button>
          <button 
            type="button"
            @click="activeFundMethod = 'virtual_account'"
            :class="[
              'py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5',
              activeFundMethod === 'virtual_account'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            ]"
          >
            <Landmark class="w-3.5 h-3.5 text-emerald-600" />
            Bank Transfer
          </button>
        </div>

        <!-- Content Area -->
        <div class="px-5 pb-[calc(24px+env(safe-area-inset-bottom))]">
          <!-- 1. PAYSTACK METHOD -->
          <div v-if="activeFundMethod === 'paystack'" class="space-y-4">
            <!-- Amount Input -->
            <div>
              <label class="text-[11px] font-bold text-gray-600 uppercase tracking-wider block mb-1.5">
                Funding Amount
              </label>
              <div class="relative">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 font-black text-gray-900 text-base">₦</span>
                <input 
                  type="text" 
                  v-model="formattedFundAmount" 
                  placeholder="5,000"
                  class="w-full bg-[#FDFCFB] border border-[#E7E2DA] rounded-2xl py-3 pl-9 pr-4 font-black text-gray-900 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5C1A]/20 focus:border-[#FF5C1A] transition-all"
                >
              </div>
            </div>

            <!-- Quick Amount Chips -->
            <div>
              <label class="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Quick Presets</label>
              <div class="flex flex-wrap gap-1.5">
                <button 
                  v-if="budgetDeficit > 0"
                  type="button"
                  @click="fundAmount = budgetDeficit"
                  :class="[
                    'py-1.5 px-2.5 rounded-xl text-xs font-bold transition-all border active:scale-95 flex items-center gap-1',
                    fundAmount === budgetDeficit 
                      ? 'bg-rose-50 text-rose-700 border-rose-300 ring-1 ring-rose-300' 
                      : 'bg-rose-50/50 text-rose-600 border-rose-200 hover:bg-rose-50'
                  ]"
                >
                  <AlertCircle class="w-3 h-3" />
                  Exact Deficit (₦{{ budgetDeficit.toLocaleString() }})
                </button>
                <button 
                  v-for="amt in [2000, 5000, 10000, 20000]" 
                  :key="amt"
                  type="button"
                  @click="fundAmount = amt"
                  :class="[
                    'py-1.5 px-2.5 rounded-xl text-xs font-bold transition-all border active:scale-95',
                    fundAmount === amt 
                      ? 'bg-gray-900 text-white border-gray-900 shadow-sm' 
                      : 'bg-white text-gray-600 border-[#E7E2DA] hover:bg-gray-50'
                  ]"
                >
                  ₦{{ amt.toLocaleString() }}
                </button>
              </div>
            </div>

            <!-- Preview Balance -->
            <div class="p-3 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
              <span class="text-gray-500 font-medium">Balance After Funding:</span>
              <span class="font-black text-emerald-600 text-sm">
                ₦{{ ((balance || 0) + Number(fundAmount || 0)).toLocaleString() }}
              </span>
            </div>

            <!-- Pay Button -->
            <button 
              type="button"
              @click="initiatePaystackFunding"
              :disabled="isInitializingFunding || fundAmount < 100"
              class="w-full py-3.5 bg-[#FF5C1A] text-white rounded-2xl font-bold text-sm hover:bg-[#e04f14] active:scale-[0.99] disabled:opacity-50 transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2"
            >
              <Loader2 v-if="isInitializingFunding" class="w-4 h-4 animate-spin" />
              <span v-else>Pay with Paystack</span>
              <ArrowRight v-if="!isInitializingFunding" class="w-4 h-4" />
            </button>
            <p class="text-[10px] text-gray-400 text-center font-medium">
              🔒 256-bit encrypted via Paystack. Supports Debit Card, USSD & Apple Pay.
            </p>
          </div>

          <!-- 2. VIRTUAL ACCOUNT METHOD -->
          <div v-else class="space-y-4">
            <div class="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 relative">
              <div class="flex items-center justify-between mb-2.5">
                <span class="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Dedicated Account
                </span>
                <span class="text-xs font-bold text-emerald-700">
                  {{ wallet?.virtualAccount?.bankName || 'Wema Bank' }}
                </span>
              </div>

              <!-- Account Number & Copy -->
              <div class="flex items-center justify-between gap-3 bg-white p-3 rounded-xl border border-emerald-100 shadow-sm mb-2.5">
                <div>
                  <span class="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Account Number</span>
                  <span class="text-lg font-black text-gray-900 tracking-wider font-mono">
                    {{ wallet?.virtualAccount?.accountNumber || 'Generating account...' }}
                  </span>
                </div>
                <button 
                  type="button"
                  @click="copyAccountNumber"
                  class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-sm"
                >
                  <CheckCheck v-if="copiedAccount" class="w-3.5 h-3.5" />
                  <Copy v-else class="w-3.5 h-3.5" />
                  {{ copiedAccount ? 'Copied!' : 'Copy' }}
                </button>
              </div>

              <!-- Account Name -->
              <div>
                <span class="text-[9px] font-bold text-emerald-900/60 uppercase tracking-wider block">Account Name</span>
                <span class="text-xs font-bold text-emerald-950 truncate block">
                  {{ wallet?.virtualAccount?.accountName || (user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Errandr Customer') }}
                </span>
              </div>
            </div>

            <!-- Steps Info -->
            <div class="space-y-2 text-xs text-gray-600">
              <div class="flex items-start gap-2">
                <div class="w-4 h-4 rounded-full bg-orange-100 text-[#FF5C1A] flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">1</div>
                <p>Transfer the desired amount from your bank app (GTB, Kuda, PalmPay, OPay, Zenith, etc.) to the account above.</p>
              </div>
              <div class="flex items-start gap-2">
                <div class="w-4 h-4 rounded-full bg-orange-100 text-[#FF5C1A] flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">2</div>
                <p>Your wallet is credited automatically. Click refresh below once you make the transfer.</p>
              </div>
            </div>

            <!-- Refresh / Check Balance Button -->
            <button 
              type="button"
              @click="checkWalletBalance"
              :disabled="isCheckingBalance"
              class="w-full py-3 bg-gray-900 text-white rounded-2xl font-bold text-xs hover:bg-gray-800 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <RefreshCcw class="w-3.5 h-3.5" :class="isCheckingBalance ? 'animate-spin' : ''" />
              <span>{{ isCheckingBalance ? 'Checking Balance...' : 'I Have Sent The Money (Refresh)' }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { 
  ArrowLeft, ChefHat, Wallet, Utensils, Settings2, 
  HeartPulse, Store, ChevronRight, Zap, Brain, 
  Download, ChevronLeft, RefreshCcw, Activity, AlertTriangle, Repeat,
  X, Search, Check, ShieldCheck, Sparkles, AlertCircle, Loader2,
  Flame, Dumbbell, Apple, Heart, Coffee, Edit2, Eye,
  CreditCard, Landmark, Copy, CheckCheck, ArrowRight,
  Calendar, Clock, Lock, Trash2, RotateCcw
} from 'lucide-vue-next';
import { meal_planner_api } from '@/api_factory/modules/meal-planner';
import { vendors_api } from '@/api_factory/modules/vendors';
import { useToast } from '@/composables/useToast';
import { useConfirmModal } from '@/composables/core/useConfirmModal';
import { useWallet } from '@/composables/modules/wallets';
import { usePayments } from '@/composables/modules/payments';
import { useUser } from '@/composables/modules/auth/user';

definePageMeta({
  layout: 'student'
});

const router = useRouter();
const route = useRoute();
const { user } = useUser();
const { balance, wallet, fetchWallet } = useWallet();
const { initializePayment, verifyPayment } = usePayments();
const { confirm } = useConfirmModal();
const roadmapRefreshKey = ref(0);

const handleBack = () => {
  if (typeof window !== 'undefined' && window.history.length > 1) {
    router.back();
  } else {
    navigateTo('/dashboard/recurring-orders');
  }
};

// Wallet In-Page Funding Modal States
const showFundWalletModal = ref(false);
const activeFundMethod = ref<'paystack' | 'virtual_account'>('paystack');
const fundAmount = ref(5000);
const copiedAccount = ref(false);
const isCheckingBalance = ref(false);
const isInitializingFunding = ref(false);

const formattedFundAmount = computed({
  get: () => fundAmount.value ? fundAmount.value.toLocaleString() : '',
  set: (val: string) => {
    const numeric = parseInt(val.replace(/[^\d]/g, ''), 10);
    fundAmount.value = isNaN(numeric) ? 0 : numeric;
  }
});

// Form States
const budget = ref(20000);
const cycleDays = ref(7);
const customCycleDays = ref<number | null>(null);
const dailyBudget = computed(() => {
  return Math.round(budget.value / Math.max(1, cycleDays.value));
});
const bufferAmount = ref(0);
const mealsPerDay = ref(2);
const allowCustomErrands = ref(false);
const includeDrinks = ref(false);
const showMedicalModal = ref(false);
const showVendorsModal = ref(false);
const isGenerating = ref(false);

const { showToast } = useToast();

// Constraints Data
const medicalConditions = ref<string[]>([]);
const dislikesList = ref<string[]>([]);
const customDislikesText = ref('');
const selectedVendors = ref<string[]>([]);
const allVendors = ref<any[]>([]);
const vendorSearchQuery = ref('');

// Breakdown Preview Modal States
const showBreakdownModal = ref(false);
const selectedMealForBreakdown = ref<any>(null);
const selectedDayForBreakdown = ref<number>(1);

// Edit Meal Modal States
const showEditModal = ref(false);
const editingDayIndex = ref(0);
const editingMealIndex = ref(0);
const editingDayNumber = ref(1);
const editingMeal = ref<any>(null);
const editingMode = ref<'swap' | 'custom'>('swap');
const editItemSearchQuery = ref('');
const selectedSwapItem = ref<any>(null);
const customEditName = ref('');
const customEditPrice = ref(1500);
const customEditVendor = ref('');
const editMealPortions = ref(1);
const editMealPreferredTime = ref('12:30');
const availableVendorItems = ref<any[]>([]);

// In-Progress Kickoff Date State
const kickoffDateStr = ref<string | null>(null);

// Available Medical & Diet Options
const medicalOptions = [
  { id: 'ulcer', name: 'Ulcer (Low Spice)', rule: 'Avoids hot chili, heavy pepper & high acid', icon: Flame },
  { id: 'diabetes', name: 'Diabetes (Low Sugar)', rule: 'Complex carbs & low glycemic index', icon: ShieldCheck },
  { id: 'hypertension', name: 'Hypertension (Low Sodium)', rule: 'Heart-healthy, low salt & low MSG', icon: Heart },
  { id: 'gerd', name: 'GERD / Acid Reflux', rule: 'Mild spices, soothing & non-greasy', icon: Coffee },
  { id: 'lactose', name: 'Lactose Intolerance', rule: 'Strictly dairy-free and milk-free', icon: AlertCircle },
  { id: 'celiac', name: 'Celiac / Gluten Free', rule: 'No wheat, indomie or flour pastries', icon: Apple },
];

const lifestyleOptions = [
  { id: 'high_protein', name: 'High Protein / Bulking', rule: 'Eggs, chicken, fish & power protein', icon: Dumbbell },
  { id: 'weight_loss', name: 'Weight Loss / Calorie Deficit', rule: 'High fiber, light oils & controlled portions', icon: Apple },
  { id: 'vegetarian', name: 'Vegetarian', rule: '100% plant-rich, no animal meat/poultry', icon: Sparkles },
  { id: 'halal', name: 'Halal Certified', rule: 'Cleanly prepared halal ingredients', icon: ShieldCheck },
];

const commonDislikeChips = [
  'Beans', 'Egg', 'Fish', 'Pork', 'Groundnuts', 
  'Salty food', 'Spicy pepper', 'Okra / Ogbono', 'Yam', 'Garri / Swallow'
];

// Cycle Days Handlers
const setCycleDays = (days: number) => {
  cycleDays.value = Math.max(1, Math.min(30, days));
  customCycleDays.value = null;
};

const onCustomCycleDaysInput = () => {
  if (customCycleDays.value && customCycleDays.value >= 1) {
    cycleDays.value = Math.min(30, Math.max(1, Math.round(customCycleDays.value)));
  }
};

const formatDisplayTime = (timeStr?: string) => {
  if (!timeStr) return '12:30 PM';
  if (timeStr.includes(':')) {
    const [hStr, mStr] = timeStr.split(':');
    const h = parseInt(hStr, 10);
    const m = parseInt(mStr || '0', 10);
    if (isNaN(h)) return timeStr;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${m.toString().padStart(2, '0')} ${ampm}`;
  }
  return timeStr;
};

// Past Days Locking Check
const isDayPastOrKickedOff = (dayNumber: number) => {
  if (!kickoffDateStr.value) {
    try {
      kickoffDateStr.value = localStorage.getItem('errandr_autopilot_kickoff') || null;
    } catch {}
  }
  if (!kickoffDateStr.value) return false;

  const [y, m, d] = kickoffDateStr.value.split('-').map(Number);
  if (!y || !m || !d) return false;
  
  const targetDate = new Date(y, m - 1, d);
  targetDate.setDate(targetDate.getDate() + (dayNumber - 1));
  targetDate.setHours(23, 59, 59, 999);

  const now = new Date();
  return now.getTime() > targetDate.getTime();
};

const hasAnyPastDays = computed(() => {
  if (!generatedPlan.value?.days) return false;
  return generatedPlan.value.days.some((d: any, idx: number) => isDayPastOrKickedOff(d.day || idx + 1));
});

// Budget Money Formatting
const formattedBudget = computed({
  get: () => {
    return budget.value ? budget.value.toLocaleString() : '';
  },
  set: (val: string) => {
    const numeric = parseInt(val.replace(/[^\d]/g, ''), 10);
    budget.value = isNaN(numeric) ? 0 : numeric;
  }
});

const calculatedDays = computed(() => {
  const avgCostPerMeal = 1500; 
  return Math.max(1, Math.floor(budget.value / (avgCostPerMeal * mealsPerDay.value)));
});

const potentialSavings = computed(() => {
  return Math.floor(budget.value * 0.4);
});

// Active Summaries
const activeMedicalSummary = computed(() => {
  const total = medicalConditions.value.length + dislikesList.value.length;
  if (total === 0) return 'None set';
  if (medicalConditions.value.length > 0) return medicalConditions.value[0];
  return `${total} active constraint${total > 1 ? 's' : ''}`;
});

const allDislikesCombined = computed(() => {
  const extra = customDislikesText.value.split(',').map(s => s.trim()).filter(Boolean);
  return Array.from(new Set([...dislikesList.value, ...extra]));
});

// Vendor Filtering
const filteredVendors = computed(() => {
  if (!vendorSearchQuery.value.trim()) return allVendors.value;
  const q = vendorSearchQuery.value.toLowerCase();
  return allVendors.value.filter(v => 
    v.storeName?.toLowerCase().includes(q) || 
    v.category?.toLowerCase().includes(q)
  );
});

const isVendorSelected = (id: string) => selectedVendors.value.includes(id);

const toggleVendor = (id: string) => {
  if (selectedVendors.value.includes(id)) {
    selectedVendors.value = selectedVendors.value.filter(v => v !== id);
  } else {
    selectedVendors.value.push(id);
  }
};

const selectAllVendors = () => {
  selectedVendors.value = allVendors.value.map(v => v._id);
};

const clearAllVendors = () => {
  selectedVendors.value = [];
};

// Medical & Diet Toggles
const toggleCondition = (name: string) => {
  if (medicalConditions.value.includes(name)) {
    medicalConditions.value = medicalConditions.value.filter(c => c !== name);
  } else {
    medicalConditions.value.push(name);
  }
};

const toggleDislikeChip = (chip: string) => {
  if (dislikesList.value.includes(chip)) {
    dislikesList.value = dislikesList.value.filter(c => c !== chip);
  } else {
    dislikesList.value.push(chip);
  }
};

// Iteration State & Normalization
const iterations = ref<any[]>([]);
const currentIterationIndex = ref(0);

const generatedPlan = computed(() => {
  if (!iterations.value || iterations.value.length === 0) return null;
  return iterations.value[currentIterationIndex.value] || null;
});

// What one meal actually costs at this budget. Shown before the plan runs so the number is real.
const perMealCost = computed(() => {
  const slots = Math.max(1, cycleDays.value * mealsPerDay.value);
  return Math.round((Number(budget.value) || 0) / slots);
});

const walletShortfall = computed(() => Math.max(0, (Number(budget.value) || 0) - (Number(balance.value) || 0)));

const budgetDeficit = computed(() => {
  if (!generatedPlan.value) return 0;
  if (typeof generatedPlan.value.budgetDeficit === 'number') {
    return generatedPlan.value.budgetDeficit;
  }
  const total = generatedPlan.value.totalCost || 0;
  return Math.max(0, total - budget.value);
});

const healthNote = computed(() => {
  if (!generatedPlan.value) return "";
  return generatedPlan.value.healthNote || "This plan is balanced for sustained energy during study sessions.";
});

// Breakdown Computeds
const mealBreakdownItems = computed(() => {
  if (!selectedMealForBreakdown.value) return [];
  if (selectedMealForBreakdown.value.breakdown?.items && selectedMealForBreakdown.value.breakdown.items.length > 0) {
    return selectedMealForBreakdown.value.breakdown.items;
  }
  // Fallback breakdown
  const name = selectedMealForBreakdown.value.name || 'Local Meal';
  const price = selectedMealForBreakdown.value.price || 1000;
  const packagingFee = selectedMealForBreakdown.value.packagingFee || 150;
  const portions = selectedMealForBreakdown.value.portions || 1;
  const foodPrice = Math.max(0, price - packagingFee);
  const unitPrice = Math.round(foodPrice / portions);
  const fallbackItems = [
    { 
      name: name, 
      category: 'Main Portion', 
      portion: `${portions} full serving${portions > 1 ? 's' : ''}`, 
      portions: portions,
      calories: 450 * portions, 
      price: foodPrice,
      unitPrice: unitPrice 
    },
    { name: 'Eco-grade Takeaway Pack', category: 'Packaging', portion: '1 container', calories: 0, price: packagingFee },
  ];
  if (!selectedMealForBreakdown.value.breakdown) {
    selectedMealForBreakdown.value.breakdown = { items: fallbackItems };
  } else {
    selectedMealForBreakdown.value.breakdown.items = fallbackItems;
  }
  return fallbackItems;
});

const incrementItemPortion = (idx: number) => {
  if (!selectedMealForBreakdown.value || !mealBreakdownItems.value[idx]) return;
  const item = mealBreakdownItems.value[idx];
  if (item.category === 'Packaging') return;
  const currentPortions = item.portions || 1;
  if (currentPortions >= 5) return;
  const unitPrice = item.unitPrice || Math.round(item.price / currentPortions);
  item.unitPrice = unitPrice;
  item.portions = currentPortions + 1;
  item.price = Math.round(unitPrice * item.portions);
  item.portion = `${item.portions} full serving${item.portions > 1 ? 's' : ''}`;
  syncBreakdownUpdatesToMeal();
};

const decrementItemPortion = (idx: number) => {
  if (!selectedMealForBreakdown.value || !mealBreakdownItems.value[idx]) return;
  const item = mealBreakdownItems.value[idx];
  if (item.category === 'Packaging') return;
  const currentPortions = item.portions || 1;
  if (currentPortions <= 1) return;
  const unitPrice = item.unitPrice || Math.round(item.price / currentPortions);
  item.unitPrice = unitPrice;
  item.portions = currentPortions - 1;
  item.price = Math.round(unitPrice * item.portions);
  item.portion = `${item.portions} full serving${item.portions > 1 ? 's' : ''}`;
  syncBreakdownUpdatesToMeal();
};

const syncBreakdownUpdatesToMeal = () => {
  if (!selectedMealForBreakdown.value || !generatedPlan.value) return;
  const itemsSum = mealBreakdownItems.value.reduce((sum: number, it: any) => sum + (it.price || 0), 0);
  selectedMealForBreakdown.value.price = itemsSum;
  const mainItem = mealBreakdownItems.value.find((it: any) => it.category !== 'Packaging');
  if (mainItem && mainItem.portions) {
    selectedMealForBreakdown.value.portions = mainItem.portions;
  }

  const dayIdx = Math.max(0, selectedDayForBreakdown.value - 1);
  const day = generatedPlan.value.days[dayIdx];
  if (day) {
    const mealsSum = day.meals.reduce((sum: number, m: any) => sum + (Number(m.price) || 0), 0);
    day.dailyCost = mealsSum + (day.deliveryFee || 350) + (day.serviceFee || 100);
    day.totalCost = day.dailyCost;
  }
  generatedPlan.value.totalCost = generatedPlan.value.days.reduce((sum: number, d: any) => sum + d.dailyCost, 0);
  generatedPlan.value.budgetDeficit = Math.max(0, generatedPlan.value.totalCost - budget.value);
};

const mealNutrition = computed(() => {
  if (selectedMealForBreakdown.value?.breakdown?.nutrition) {
    return selectedMealForBreakdown.value.breakdown.nutrition;
  }
  return {
    calories: 650,
    protein: 28,
    carbs: 75,
    fats: 18,
    fiber: 6,
    benefit: "Rich in complex carbohydrates and high-quality protein to support long campus study sessions."
  };
});

// Edit Swap Computeds
const filteredAvailableItems = computed(() => {
  if (!editItemSearchQuery.value.trim()) return availableVendorItems.value;
  const q = editItemSearchQuery.value.toLowerCase();
  return availableVendorItems.value.filter(item => 
    item.name?.toLowerCase().includes(q) || 
    item.vendor?.storeName?.toLowerCase().includes(q)
  );
});

const currentPreviewPrice = computed(() => {
  const p = Math.max(1, editMealPortions.value || 1);
  if (editingMode.value === 'swap') {
    const base = selectedSwapItem.value?.price || (editingMeal.value?.price ? Math.max(0, editingMeal.value.price - 150) : 1500);
    return (base * p) + 150;
  }
  const custom = customEditPrice.value || 1500;
  return (custom * p) + 150;
});

// Robust Data Normalization
const normalizeIteration = (iter: any) => {
  if (!iter) return null;

  const days = (iter.days || []).map((d: any, dayIdx: number) => {
    const foodSubtotal = Number(d.foodSubtotal ?? 0);
    const packagingFee = Number(d.packagingFee ?? 0);
    const deliveryFee = Number(d.deliveryFee ?? 350);
    const serviceFee = Number(d.serviceFee ?? 100);

    const meals = (d.meals || []).map((m: any, mIdx: number) => {
      const firstOpt = (m.options && m.options.length > 0) ? m.options[0] : {};
      const vendorName = firstOpt.vendor?.storeName || firstOpt.vendor?.name || m.vendor?.storeName || m.vendor?.name || m.vendorName || (m.isCustom ? 'Custom Request' : (m.source || 'Campus Vendor'));
      const vendorLogo = firstOpt.vendor?.logo || firstOpt.vendor?.image || m.vendor?.logo || m.logo || '';
      const mealName = m.name || m.mealName || firstOpt.product?.name || `Meal ${mIdx + 1}`;
      const price = Number(m.estimatedCost ?? m.price ?? m.mealPrice ?? firstOpt.price ?? 0);
      const isCustom = Boolean(m.isCustom || firstOpt.category === 'custom' || firstOpt.product?._id === 'custom');
      const mealType = m.type || m.mealType || (mIdx === 0 ? 'breakfast' : mIdx === 1 ? 'lunch' : 'dinner');
      const portions = Number(m.portions || 1);
      const preferredTime = m.preferredTime || (mIdx === 0 ? '08:30' : mIdx === 1 ? '12:30' : '18:30');

      const mealId = m.id || m._id || `meal-${dayIdx}-${mIdx}-${mealName.replace(/\s+/g, '-').toLowerCase()}-${Math.random().toString(36).substring(2, 7)}`;

      return {
        ...m,
        id: mealId,
        name: mealName,
        type: mealType,
        source: vendorName,
        logo: vendorLogo,
        price,
        portions,
        preferredTime,
        isCustom,
        packagingFee: m.packagingFee || 150,
        options: m.options || [],
        breakdown: m.breakdown || null
      };
    });

    const mealsSum = meals.reduce((sum: number, m: any) => sum + (m.price || 0), 0);
    const calculatedDailyCost = mealsSum + deliveryFee + serviceFee;
    const dailyCost = Number(d.dailyCost ?? d.totalCost ?? calculatedDailyCost);
    const dayId = d.id || d._id || `day-${d.day || dayIdx + 1}-${Math.random().toString(36).substring(2, 7)}`;

    return {
      ...d,
      id: dayId,
      day: d.day || dayIdx + 1,
      totalCost: dailyCost,
      dailyCost,
      foodSubtotal,
      packagingFee,
      deliveryFee,
      serviceFee,
      meals
    };
  });

  const totalCost = Number(iter.totalCost ?? days.reduce((sum: number, d: any) => sum + d.dailyCost, 0));
  const foodSubtotal = Number(iter.foodSubtotal ?? days.reduce((sum: number, d: any) => sum + (d.foodSubtotal || 0), 0));
  const packagingTotal = Number(iter.packagingTotal ?? days.reduce((sum: number, d: any) => sum + (d.packagingFee || 0), 0));
  const deliveryTotal = Number(iter.deliveryTotal ?? days.reduce((sum: number, d: any) => sum + (d.deliveryFee || 0), 0));
  const serviceTotal = Number(iter.serviceTotal ?? days.reduce((sum: number, d: any) => sum + (d.serviceFee || 0), 0));
  const deficit = Number(iter.budgetDeficit ?? Math.max(0, totalCost - budget.value));

  return {
    ...iter,
    totalCost,
    foodSubtotal,
    packagingTotal,
    deliveryTotal,
    serviceTotal,
    budgetDeficit: deficit,
    healthNote: iter.healthNote || '',
    days
  };
};

const generatePlan = async () => {
  if (budget.value <= 0) {
    showToast('Please enter a valid budget amount', 'error', undefined, 'Budget Required');
    return;
  }

  isGenerating.value = true;
  try {
    const res = await meal_planner_api.generateIterations({
      budget: budget.value,
      dailyBudget: dailyBudget.value,
      bufferAmount: bufferAmount.value,
      cycleDays: cycleDays.value,
      totalDays: cycleDays.value,
      mealsPerDay: mealsPerDay.value,
      vendors: selectedVendors.value,
      medicalConditions: medicalConditions.value,
      dislikes: allDislikesCombined.value,
      allowCustomErrands: allowCustomErrands.value,
      includeDrinks: includeDrinks.value,
      count: 3
    });
    
    const rawData = Array.isArray(res) 
      ? res 
      : (Array.isArray(res?.data) ? res.data : (res?.data?.data || []));

    if (!Array.isArray(rawData) || rawData.length === 0) {
      showToast('No meals could be generated with the current constraints. Try adjusting your preferences.', 'warning', undefined, 'No Options');
      return;
    }

    const iters = rawData.map(normalizeIteration).filter(Boolean);
    iterations.value = iters;
    currentIterationIndex.value = 0;
    showToast(`Generated ${iters.length} tailored plan iterations from onboarded vendors!`, 'success', undefined, 'Plan Ready');
  } catch (err: any) {
    const msg = err?.response?.data?.message || err?.message || 'Failed to generate plan';
    showToast(msg, 'error', undefined, 'Generation Error');
  } finally {
    isGenerating.value = false;
  }
};

const nextIteration = () => {
  if (currentIterationIndex.value < iterations.value.length - 1) {
    currentIterationIndex.value++;
  }
};

const prevIteration = () => {
  if (currentIterationIndex.value > 0) {
    currentIterationIndex.value--;
  }
};

const spinAgain = async () => {
  isGenerating.value = true;
  try {
    const res = await meal_planner_api.generateIterations({
      budget: budget.value,
      dailyBudget: dailyBudget.value,
      bufferAmount: bufferAmount.value,
      cycleDays: cycleDays.value,
      totalDays: cycleDays.value,
      mealsPerDay: mealsPerDay.value,
      vendors: selectedVendors.value,
      medicalConditions: medicalConditions.value,
      dislikes: allDislikesCombined.value,
      allowCustomErrands: allowCustomErrands.value,
      includeDrinks: includeDrinks.value,
      count: 1
    });
    
    const rawData = Array.isArray(res) 
      ? res 
      : (Array.isArray(res?.data) ? res.data : (res?.data?.data || []));

    const newIter = rawData[0] ? normalizeIteration(rawData[0]) : null;
    if (newIter) {
      iterations.value.push(newIter);
      currentIterationIndex.value = iterations.value.length - 1;
      showToast('New iteration generated!', 'success', undefined, 'Updated');
    }
  } catch (err: any) {
    showToast(err?.response?.data?.message || 'Failed to spin again', 'error', undefined, 'Error');
  } finally {
    isGenerating.value = false;
  }
};

// Meal Breakdown Interaction
const openMealBreakdown = (meal: any, dayNumber: number) => {
  selectedMealForBreakdown.value = meal;
  selectedDayForBreakdown.value = dayNumber;
  showBreakdownModal.value = true;
};

// Edit Meal Interaction
const openEditMeal = (day: any, dayIndex: number, meal: any, mealIndex: number) => {
  const dayNum = day.day || dayIndex + 1;
  if (isDayPastOrKickedOff(dayNum)) {
    showToast('This day has already kicked off and cannot be edited to maintain order history.', 'warning', undefined, 'Day Locked');
    return;
  }
  editingDayIndex.value = dayIndex;
  editingMealIndex.value = mealIndex;
  editingDayNumber.value = dayNum;
  editingMeal.value = meal;
  editingMode.value = 'swap';
  selectedSwapItem.value = null;
  customEditName.value = meal.name;
  customEditPrice.value = meal.price;
  customEditVendor.value = meal.source;
  editMealPortions.value = meal.portions || 1;
  editMealPreferredTime.value = meal.preferredTime || (mealIndex === 0 ? '08:30' : mealIndex === 1 ? '12:30' : '18:30');
  showEditModal.value = true;
};

const triggerEditFromBreakdown = () => {
  if (!generatedPlan.value || !selectedMealForBreakdown.value) return;
  const dayIdx = Math.max(0, selectedDayForBreakdown.value - 1);
  const day = generatedPlan.value.days[dayIdx];
  if (!day) return;
  const mealIdx = day.meals.findIndex((m: any) => m.name === selectedMealForBreakdown.value.name);
  showBreakdownModal.value = false;
  openEditMeal(day, dayIdx, selectedMealForBreakdown.value, Math.max(0, mealIdx));
};

const selectSwapItem = (item: any) => {
  selectedSwapItem.value = item;
};

// Save Meal Edit & Recalculate Everything in Real-Time
const saveMealEdit = () => {
  if (!generatedPlan.value) return;
  const day = generatedPlan.value.days[editingDayIndex.value];
  if (!day || !day.meals[editingMealIndex.value]) return;

  const currentMeal = day.meals[editingMealIndex.value];
  const portions = Math.max(1, Math.min(5, editMealPortions.value || 1));
  currentMeal.portions = portions;
  currentMeal.preferredTime = editMealPreferredTime.value || '12:30';

  if (editingMode.value === 'swap' && selectedSwapItem.value) {
    const item = selectedSwapItem.value;
    const baseFoodPrice = Number(item.price || 1500);
    const packaging = 150;
    const totalMealPrice = (baseFoodPrice * portions) + packaging;
    currentMeal.name = item.name;
    currentMeal.price = totalMealPrice;
    currentMeal.source = item.vendor?.storeName || 'Campus Vendor';
    currentMeal.logo = item.vendor?.logo || '';
    currentMeal.isCustom = false;
    currentMeal.packagingFee = packaging;
    currentMeal.breakdown = {
      items: [
        { 
          name: item.name, 
          category: 'Main Portion', 
          portion: `${portions} portion${portions > 1 ? 's' : ''}`, 
          portions: portions,
          calories: 420 * portions, 
          price: baseFoodPrice * portions,
          unitPrice: baseFoodPrice
        },
        { name: 'Eco-grade Takeaway Pack', category: 'Packaging', portion: '1 container', calories: 0, price: packaging },
      ],
      nutrition: {
        calories: Math.round(700 * (1 + (portions - 1) * 0.7)),
        protein: Math.round(32 * portions),
        carbs: Math.round(80 * (1 + (portions - 1) * 0.7)),
        fats: Math.round(16 * (1 + (portions - 1) * 0.7)),
        fiber: 6 * portions,
        benefit: `Freshly prepared by ${item.vendor?.storeName || 'Campus Vendor'}, fueling campus stamina with high protein and clean energy.`
      }
    };
  } else if (editingMode.value === 'custom') {
    const basePrice = Number(customEditPrice.value) || 1500;
    const packaging = 150;
    const totalMealPrice = (basePrice * portions) + packaging;
    currentMeal.name = customEditName.value || currentMeal.name;
    currentMeal.price = totalMealPrice;
    currentMeal.source = customEditVendor.value || 'Custom Request';
    currentMeal.isCustom = true;
    currentMeal.packagingFee = packaging;
    currentMeal.breakdown = {
      items: [
        { 
          name: currentMeal.name, 
          category: 'Custom Dish', 
          portion: `${portions} portion${portions > 1 ? 's' : ''}`, 
          portions: portions,
          calories: 450 * portions, 
          price: basePrice * portions,
          unitPrice: basePrice
        },
        { name: 'Eco-grade Takeaway Pack', category: 'Packaging', portion: '1 container', calories: 0, price: packaging },
      ],
      nutrition: {
        calories: 650 * portions,
        protein: 28 * portions,
        carbs: 75 * portions,
        fats: 18 * portions,
        fiber: 6 * portions,
        benefit: "Tailored to your customized campus errand request."
      }
    };
  } else {
    const packaging = currentMeal.packagingFee || 150;
    const prevFoodPrice = Math.max(0, (currentMeal.price || 1500) - packaging);
    const prevPortions = currentMeal.portions || 1;
    const unitFoodPrice = prevFoodPrice / prevPortions;
    currentMeal.price = Math.round(unitFoodPrice * portions) + packaging;
  }

  // Recalculate all totals in real-time
  recalculatePlanTotals();

  // Update Nutrition Insight
  generatedPlan.value.healthNote = `Updated roadmap with customized meal selections. Provides balanced daily energy supporting your weekly goals.`;

  showEditModal.value = false;
  showToast(`Day ${editingDayNumber.value} updated! Total and nutrition re-evaluated.`, 'success', undefined, 'Meal Updated');
};

// Real-Time Roadmap Recalculation Engine
const recalculatePlanTotals = () => {
  if (!generatedPlan.value) return;
  const plan = generatedPlan.value;
  if (!plan.days || plan.days.length === 0) {
    plan.totalCost = 0;
    plan.foodSubtotal = 0;
    plan.packagingTotal = 0;
    plan.deliveryTotal = 0;
    plan.serviceTotal = 0;
    plan.budgetDeficit = 0;
    return;
  }

  // Recalculate each day
  plan.days.forEach((d: any, idx: number) => {
    d.day = idx + 1;
    const mealsCount = d.meals ? d.meals.length : 0;
    const foodSub = (d.meals || []).reduce((sum: number, m: any) => {
      const pkg = Number(m.packagingFee || 150);
      const pr = Number(m.price || 0);
      const foodP = Math.max(0, pr - pkg);
      return sum + (Number(m.foodSubtotal ?? foodP) || 0);
    }, 0);
    const packagingFee = mealsCount * 150;
    const deliveryFee = mealsCount > 0 ? Number(d.deliveryFee ?? 350) : 0;
    const serviceFee = mealsCount > 0 ? Number(d.serviceFee ?? 100) : 0;

    d.foodSubtotal = foodSub;
    d.packagingFee = packagingFee;
    d.deliveryFee = deliveryFee;
    d.serviceFee = serviceFee;
    const mealsSum = (d.meals || []).reduce((sum: number, m: any) => sum + (Number(m.price) || 0), 0);
    d.dailyCost = mealsSum + deliveryFee + serviceFee;
    d.totalCost = d.dailyCost;
  });

  const totalCost = plan.days.reduce((sum: number, d: any) => sum + d.dailyCost, 0);
  plan.totalCost = totalCost;
  plan.foodSubtotal = plan.days.reduce((sum: number, d: any) => sum + (d.foodSubtotal || 0), 0);
  plan.packagingTotal = plan.days.reduce((sum: number, d: any) => sum + (d.packagingFee || 0), 0);
  plan.deliveryTotal = plan.days.reduce((sum: number, d: any) => sum + (d.deliveryFee || 0), 0);
  plan.serviceTotal = plan.days.reduce((sum: number, d: any) => sum + (d.serviceFee || 0), 0);
  const maxAllowedBudget = Number(budget.value || 0) + Number(bufferAmount.value || 0);
  plan.budgetDeficit = Math.max(0, totalCost - maxAllowedBudget);

  // Sync back to localStorage if plan was previously stored
  try {
    const existing = localStorage.getItem('errandr_autopilot_imported_plan');
    if (existing) {
      localStorage.setItem('errandr_autopilot_imported_plan', JSON.stringify({
        ...plan,
        cycleDays: plan.days.length,
        budget: budget.value,
        dailyBudget: dailyBudget.value,
        mealsPerDay: mealsPerDay.value,
        selectedVendors: selectedVendors.value,
        medicalConditions: medicalConditions.value,
        importedAt: new Date().toISOString()
      }));
    }
  } catch (e) {
    console.error('Failed to sync plan to local storage', e);
  }
};

// Delete Meal From Day Card
const deleteMealFromDay = async (dayIndex: number, mealIndex: number) => {
  if (!generatedPlan.value) return;
  const day = generatedPlan.value.days[dayIndex];
  if (!day) return;
  const dayNum = day.day || dayIndex + 1;
  if (isDayPastOrKickedOff(dayNum)) {
    showToast('Cannot delete meals from locked past days.', 'warning', undefined, 'Day Locked');
    return;
  }
  const deletedMeal = day.meals?.[mealIndex];
  const deletedMealName = deletedMeal?.name || 'Meal';

  const confirmed = await confirm({
    title: `Remove ${deletedMealName}?`,
    message: `Are you sure you want to remove this meal from Day ${dayNum}? Your daily total and roadmap budget will be recalculated.`,
    confirmText: 'Remove Meal',
    cancelText: 'Keep Meal',
    variant: 'danger'
  });

  if (!confirmed) return;

  const currentIter = iterations.value[currentIterationIndex.value];
  if (!currentIter || !currentIter.days) return;
  const targetDay = currentIter.days[dayIndex];
  if (!targetDay || !targetDay.meals) return;

  // Filter out to create a fresh array reference
  targetDay.meals = targetDay.meals.filter((_: any, idx: number) => idx !== mealIndex);

  recalculatePlanTotals();

  // Force deep reactivity update across iterations
  iterations.value[currentIterationIndex.value] = { ...currentIter };
  iterations.value = [...iterations.value];

  // Increment refresh key for internal DOM refresh so deleted item disappears immediately
  roadmapRefreshKey.value++;
  await nextTick();

  showToast(`${deletedMealName} removed from Day ${dayNum}. Roadmap recalculated!`, 'info', undefined, 'Meal Deleted');
};

// Delete Entire Day From Roadmap
const deleteEntireDay = async (dayIndex: number) => {
  if (!generatedPlan.value) return;
  const day = generatedPlan.value.days[dayIndex];
  if (!day) return;
  const dayNum = day.day || dayIndex + 1;
  if (isDayPastOrKickedOff(dayNum)) {
    showToast('Cannot delete locked past days.', 'warning', undefined, 'Day Locked');
    return;
  }

  const confirmed = await confirm({
    title: `Delete Day ${dayNum}?`,
    message: `Are you sure you want to delete Day ${dayNum} from your roadmap? All meals for this day will be removed and your schedule will be recalculated.`,
    confirmText: 'Delete Day',
    cancelText: 'Keep Day',
    variant: 'danger'
  });

  if (!confirmed) return;

  const currentIter = iterations.value[currentIterationIndex.value];
  if (!currentIter || !currentIter.days) return;

  // Filter out day to create a fresh array reference
  currentIter.days = currentIter.days.filter((_: any, idx: number) => idx !== dayIndex);

  cycleDays.value = Math.max(1, currentIter.days.length);
  recalculatePlanTotals();

  // Force deep reactivity update across iterations
  iterations.value[currentIterationIndex.value] = { ...currentIter };
  iterations.value = [...iterations.value];

  // Increment refresh key for internal DOM refresh so deleted item disappears immediately
  roadmapRefreshKey.value++;
  await nextTick();

  showToast(`Day ${dayNum} removed from roadmap. Total re-evaluated!`, 'info', undefined, 'Day Removed');
};

// Delete Current Meal Inside Edit Modal
const deleteCurrentEditingMeal = async () => {
  if (!generatedPlan.value) return;
  const day = generatedPlan.value.days[editingDayIndex.value];
  if (!day) return;
  const dayNum = day.day || editingDayIndex.value + 1;
  if (isDayPastOrKickedOff(dayNum)) {
    showToast('Cannot delete meals from locked past days.', 'warning', undefined, 'Day Locked');
    return;
  }
  const deletedMeal = day.meals?.[editingMealIndex.value];
  const deletedMealName = deletedMeal?.name || 'Meal';

  const confirmed = await confirm({
    title: `Remove ${deletedMealName}?`,
    message: `Are you sure you want to remove this meal from Day ${dayNum}?`,
    confirmText: 'Remove Meal',
    cancelText: 'Keep Meal',
    variant: 'danger'
  });

  if (!confirmed) return;

  const currentIter = iterations.value[currentIterationIndex.value];
  if (!currentIter || !currentIter.days) return;
  const targetDay = currentIter.days[editingDayIndex.value];
  if (!targetDay || !targetDay.meals) return;

  targetDay.meals = targetDay.meals.filter((_: any, idx: number) => idx !== editingMealIndex.value);
  showEditModal.value = false;
  recalculatePlanTotals();

  iterations.value[currentIterationIndex.value] = { ...currentIter };
  iterations.value = [...iterations.value];

  roadmapRefreshKey.value++;
  await nextTick();

  showToast(`${deletedMealName} removed from Day ${dayNum}. Roadmap recalculated!`, 'info', undefined, 'Meal Deleted');
};

// Delete Meal From Breakdown Modal
const deleteMealFromBreakdown = async () => {
  if (!generatedPlan.value || !selectedMealForBreakdown.value) return;
  const dayIdx = Math.max(0, selectedDayForBreakdown.value - 1);
  const day = generatedPlan.value.days[dayIdx];
  if (!day) return;
  if (isDayPastOrKickedOff(selectedDayForBreakdown.value)) {
    showToast('Cannot delete meals from locked past days.', 'warning', undefined, 'Day Locked');
    return;
  }
  const mealIdx = day.meals.findIndex((m: any) => m.name === selectedMealForBreakdown.value.name);
  if (mealIdx < 0) return;
  const deletedName = day.meals[mealIdx].name;

  const confirmed = await confirm({
    title: `Remove ${deletedName}?`,
    message: `Are you sure you want to remove this meal from Day ${selectedDayForBreakdown.value}?`,
    confirmText: 'Remove Meal',
    cancelText: 'Keep Meal',
    variant: 'danger'
  });

  if (!confirmed) return;

  const currentIter = iterations.value[currentIterationIndex.value];
  if (!currentIter || !currentIter.days) return;
  const targetDay = currentIter.days[dayIdx];
  if (!targetDay || !targetDay.meals) return;

  targetDay.meals = targetDay.meals.filter((_: any, idx: number) => idx !== mealIdx);
  showBreakdownModal.value = false;
  recalculatePlanTotals();

  iterations.value[currentIterationIndex.value] = { ...currentIter };
  iterations.value = [...iterations.value];

  roadmapRefreshKey.value++;
  await nextTick();

  showToast(`${deletedName} removed from Day ${selectedDayForBreakdown.value}. Roadmap recalculated!`, 'info', undefined, 'Meal Deleted');
};

// Clear Configuration and Restart from Scratch
const confirmResetConfiguration = async () => {
  const confirmed = await confirm({
    title: 'Restart from Scratch?',
    message: 'Are you sure you want to clear your current configuration and restart from scratch? All customized selections will be reset.',
    confirmText: 'Reset All',
    cancelText: 'Keep Current',
    variant: 'warning'
  });

  if (!confirmed) return;

  try {
    localStorage.removeItem('errandr_autopilot_imported_plan');
  } catch (e) {
    console.error('Failed to clear stored plan', e);
  }
  budget.value = 20000;
  cycleDays.value = 7;
  customCycleDays.value = null;
  bufferAmount.value = 0;
  mealsPerDay.value = 2;
  allowCustomErrands.value = false;
  includeDrinks.value = false;
  medicalConditions.value = [];
  dislikesList.value = [];
  customDislikesText.value = '';
  selectedVendors.value = [];
  iterations.value = [];
  currentIterationIndex.value = 0;
  showBreakdownModal.value = false;
  showEditModal.value = false;
  showMedicalModal.value = false;
  showVendorsModal.value = false;
  roadmapRefreshKey.value++;
  await nextTick();
  showToast('Configuration and saved plan cleared! You can now start fresh.', 'info', undefined, 'Plan Reset');
};

const pushToAutopilot = () => {
  if (!generatedPlan.value) {
    showToast('Please generate an optimized meal plan first before pushing to Autopilot.', 'warning', undefined, 'No Plan Found');
    return;
  }

  try {
    localStorage.setItem('errandr_autopilot_imported_plan', JSON.stringify({
      ...generatedPlan.value,
      cycleDays: cycleDays.value,
      budget: budget.value,
      dailyBudget: dailyBudget.value,
      mealsPerDay: mealsPerDay.value,
      selectedVendors: selectedVendors.value,
      medicalConditions: medicalConditions.value,
      importedAt: new Date().toISOString()
    }));
  } catch (err) {
    console.error('Failed to store plan for autopilot', err);
  }

  showToast('Meal Plan successfully pushed to Autopilot! Redirecting to your schedule...', 'success', undefined, 'Autopilot Activated');
  setTimeout(() => {
    navigateTo('/dashboard/recurring-orders');
  }, 500);
};

const downloadPlan = () => {
  showToast('Generating downloadable meal schedule PDF...', 'info', undefined, 'Download');
};

// Wallet In-Page Funding Methods
const openFundWalletModal = (preset?: number) => {
  if (preset && preset > 0) {
    fundAmount.value = preset;
  } else if (budgetDeficit.value > 0) {
    fundAmount.value = budgetDeficit.value;
  } else {
    fundAmount.value = 5000;
  }
  fetchWallet();
  showFundWalletModal.value = true;
};

const initiatePaystackFunding = async () => {
  if (fundAmount.value < 100) {
    showToast('Minimum funding amount is ₦100', 'warning', undefined, 'Invalid Amount');
    return;
  }
  isInitializingFunding.value = true;
  try {
    const callbackUrl = `${window.location.origin}${window.location.pathname}?funded=true`;
    const res = await initializePayment({
      amount: fundAmount.value,
      purpose: 'wallet_funding',
      callbackUrl,
      metadata: {
        userId: user.value?._id,
        purpose: 'wallet_funding',
      }
    });
    const authUrl = res?.data?.authorization_url || res?.authorization_url;
    const reference = res?.data?.reference || res?.reference;
    if (reference) {
      localStorage.setItem('recent_topup_ref', reference);
    }
    if (authUrl) {
      window.location.href = authUrl;
    } else {
      showToast('Unable to launch Paystack gateway. Please try bank transfer.', 'error', undefined, 'Gateway Error');
    }
  } catch (err: any) {
    const msg = err?.response?.data?.message || err?.message || 'Failed to initialize payment';
    showToast(msg, 'error', undefined, 'Payment Error');
  } finally {
    isInitializingFunding.value = false;
  }
};

const copyAccountNumber = async () => {
  const accNum = wallet.value?.virtualAccount?.accountNumber;
  if (!accNum) return;
  try {
    await navigator.clipboard.writeText(accNum);
    copiedAccount.value = true;
    showToast('Account number copied to clipboard!', 'success', undefined, 'Copied');
    setTimeout(() => { copiedAccount.value = false; }, 2500);
  } catch {
    showToast('Account number: ' + accNum, 'info', undefined, 'Account Number');
  }
};

const checkWalletBalance = async () => {
  isCheckingBalance.value = true;
  const oldBalance = balance.value;
  await fetchWallet();
  isCheckingBalance.value = false;
  if (balance.value > oldBalance) {
    showToast(`Payment received! New balance: ₦${balance.value.toLocaleString()}`, 'success', undefined, 'Wallet Funded');
  } else {
    showToast(`Current balance: ₦${balance.value.toLocaleString()}. Transfers typically reflect in 30-60 seconds.`, 'info', undefined, 'Balance Checked');
  }
};

onMounted(async () => {
  fetchWallet();

  // Restore saved meal plan from localStorage if user is returning or editing from Autopilot
  try {
    kickoffDateStr.value = localStorage.getItem('errandr_autopilot_kickoff') || null;
    const savedPlan = localStorage.getItem('errandr_autopilot_imported_plan');
    if (savedPlan) {
      const parsed = JSON.parse(savedPlan);
      if (parsed) {
        if (parsed.cycleDays) {
          cycleDays.value = Number(parsed.cycleDays);
        } else if (parsed.days && parsed.days.length) {
          cycleDays.value = parsed.days.length;
        }
        if (parsed.budget) {
          budget.value = Number(parsed.budget);
        }
        if (parsed.bufferAmount !== undefined) bufferAmount.value = Number(parsed.bufferAmount);
        if (parsed.mealsPerDay) mealsPerDay.value = Number(parsed.mealsPerDay);
        if (Array.isArray(parsed.selectedVendors) && parsed.selectedVendors.length > 0) {
          selectedVendors.value = parsed.selectedVendors;
        }
        if (Array.isArray(parsed.medicalConditions)) medicalConditions.value = parsed.medicalConditions;
        if (Array.isArray(parsed.dislikes)) dislikesList.value = parsed.dislikes;
        if (typeof parsed.allowCustomErrands === 'boolean') allowCustomErrands.value = parsed.allowCustomErrands;
        if (typeof parsed.includeDrinks === 'boolean') includeDrinks.value = parsed.includeDrinks;

        const normalized = normalizeIteration(parsed);
        if (normalized && normalized.days && normalized.days.length > 0) {
          iterations.value = [normalized];
          currentIterationIndex.value = 0;
        }
      }
    }
  } catch (err) {
    console.error('Failed to restore saved meal desk plan', err);
  }

  try {
    const res = await vendors_api.getAll();
    allVendors.value = res.data?.vendors || res.data || [];
  } catch (err) {
    console.error('Failed to load vendors', err);
  }

  // Preload available vendor items for instant swapping
  try {
    const itemsRes = await meal_planner_api.getMealItems();
    availableVendorItems.value = itemsRes.data || [];
  } catch (err) {
    console.error('Failed to load menu items', err);
  }

  // Check for return from Paystack verification
  const reference = (route.query.reference as string) || (route.query.trxref as string) || localStorage.getItem('recent_topup_ref');
  if (route.query.reference || route.query.funded || route.query.trxref) {
    if (reference) {
      try {
        const res = await verifyPayment(reference);
        const success = res?.status === 'success' || res?.data?.status === 'success';
        if (success) {
          showToast('Wallet funded successfully! Your balance has been updated.', 'success', undefined, 'Funding Complete');
          await fetchWallet();
        }
      } catch (e) {
        console.warn('Verification error:', e);
      } finally {
        localStorage.removeItem('recent_topup_ref');
        const url = new URL(window.location.href);
        url.searchParams.delete('reference');
        url.searchParams.delete('trxref');
        url.searchParams.delete('funded');
        window.history.replaceState({}, '', url.toString());
      }
    }
  }
});
</script>

<style scoped>
input[type="number"]::-webkit-inner-spin-button,
input[type="number"]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style>

<style scoped>
/* MEAL DESK — planner first, decoration never. */

.prep {
  border-radius: 20px;
  background: #f26a2e;
  color: #fff;
  padding: 26px;
}

.prep-label {
  margin: 0;
  font-size: 14px;
  font-weight: 650;
  opacity: 0.85;
}

.prep-amount {
  margin: 6px 0 0;
  font-size: clamp(40px, 8vw, 56px);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.prep-sub {
  margin: 10px 0 20px;
  font-size: 15px;
  line-height: 1.5;
  opacity: 0.9;
  max-width: 40ch;
}

.prep-btn {
  width: 100%;
  padding: 15px 20px;
  border: 0;
  border-radius: 13px;
  background: #141110;
  color: #faf8f5;
  font-size: 16px;
  font-weight: 750;
  cursor: pointer;
}

.prep-btn:active {
  transform: scale(0.99);
}

.start-over {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  border-radius: 11px;
  border: 1px solid #e8e2d9;
  background: transparent;
  color: #6b655d;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.start-over:hover {
  border-color: #f26a2e;
  color: #f26a2e;
}

.wallet-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  padding: 9px 12px;
  border-radius: 10px;
  background: #faf8f5;
  font-size: 14px;
  color: #6b655d;
}

.wallet-line.short {
  background: rgba(242, 106, 46, 0.1);
  color: #a03d0f;
}

.wallet-add {
  padding: 6px 11px;
  border-radius: 9px;
  border: 0;
  background: #f26a2e;
  color: #fff;
  font-size: 13.5px;
  font-weight: 750;
  cursor: pointer;
}

/* ─── MealDesk redesign: neutral, calm, one accent ─── */
.meal-page {
  min-height: 100vh;
  background: #fbfaf8;
  padding-bottom: 40px;
}

.meal-shell {
  max-width: 1180px;
  margin: 0 auto;
  padding: 20px 0 0;
}

.meal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}

.meal-eyebrow {
  margin: 0 0 5px;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: #c2541f;
}

.meal-head h1 {
  margin: 0;
  font-size: 30px;
  font-weight: 850;
  letter-spacing: -0.04em;
  color: #171310;
}

.meal-sub {
  max-width: 44ch;
  margin: 5px 0 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: #8b847a;
}

.meal-head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.wallet-chip {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 8px 9px 8px 12px;
  border: 1px solid #e7e2da;
  border-radius: 12px;
  background: #fff;
  color: #171310;
  cursor: pointer;
}

.wallet-chip > svg { color: #c2541f; }

.wallet-chip span:not(.wallet-add) {
  display: flex;
  flex-direction: column;
  text-align: left;
  line-height: 1.1;
}

.wallet-chip small {
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #a39b91;
}

.wallet-chip b {
  margin-top: 2px;
  font-size: 12px;
  font-weight: 850;
}

.wallet-add {
  padding: 5px 8px;
  border-radius: 7px;
  background: #fdf1e8;
  color: #c2541f;
  font-size: 9.5px;
  font-weight: 800;
}

.quiet-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 9px 11px;
  border: 1px solid #e7e2da;
  border-radius: 10px;
  background: #fff;
  color: #6d665d;
  font-size: 10.5px;
  font-weight: 750;
  cursor: pointer;
}

.quiet-btn:hover { color: #171310; border-color: #cfc7bb; }
.quiet-btn:disabled { opacity: 0.45; cursor: not-allowed; }

.meal-layout {
  display: grid;
  grid-template-columns: 348px minmax(0, 1fr);
  align-items: start;
  gap: 22px;
}

.setup-card {
  position: sticky;
  top: 18px;
  padding: 18px;
  border: 1px solid #e7e2da;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 6px 22px rgba(23, 19, 15, 0.035);
}

.card-title {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f0ece6;
}

.card-title h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 850;
  color: #171310;
}

.card-title p {
  margin: 3px 0 0;
  font-size: 10.5px;
  color: #a39b91;
}

.step-pill {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 8px;
  background: #f5f2ed;
  color: #8b847a;
  font-size: 10px;
  font-weight: 850;
}

.setup-field {
  padding-top: 15px;
}

.setup-field > label {
  display: block;
  margin-bottom: 7px;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #8b847a;
}

.money-input {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 11px;
  border: 1px solid #e7e2da;
  border-radius: 10px;
  background: #fcfbf9;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.money-input:focus-within {
  border-color: #f0a074;
  background: #fff;
}

.money-input span {
  font-size: 13px;
  font-weight: 800;
  color: #8b847a;
}

.money-input input {
  width: 100%;
  padding: 10px 0;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 16px;
  font-weight: 850;
  color: #171310;
}

.field-note {
  margin: 6px 0 0;
  font-size: 9.5px;
  line-height: 1.45;
  color: #9a9389;
}

.field-note.short { color: #a35a22; }

.field-note button {
  border: 0;
  background: transparent;
  color: #c2541f;
  font-size: 9.5px;
  font-weight: 800;
  cursor: pointer;
}

.segmented {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  padding: 3px;
  border-radius: 10px;
  background: #f5f2ed;
}

.segmented:has(> :nth-child(3):last-child) {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.segmented button {
  padding: 7px 2px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #8b847a;
  font-size: 10px;
  font-weight: 750;
  cursor: pointer;
}

.segmented button.active {
  background: #fff;
  color: #171310;
  box-shadow: 0 1px 4px rgba(23, 19, 15, 0.08);
}

.pref-row {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 9px 0;
  border: 0;
  border-bottom: 1px solid #f2eee8;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.pref-icon {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 8px;
  background: #f7f4ef;
  color: #8b847a;
}

.pref-copy {
  min-width: 0;
  flex: 1;
}

.pref-copy b {
  display: block;
  font-size: 11px;
  font-weight: 750;
  color: #2c2822;
}

.pref-copy small {
  display: block;
  margin-top: 1px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 9.5px;
  color: #a39b91;
}

.pref-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 0;
  border-bottom: 1px solid #f2eee8;
}

.pref-toggle:last-of-type { border-bottom: 0; }

.pref-toggle b {
  display: block;
  font-size: 11px;
  font-weight: 750;
  color: #2c2822;
}

.pref-toggle small {
  display: block;
  margin-top: 1px;
  font-size: 9.5px;
  color: #a39b91;
}

.switch {
  position: relative;
  width: 34px;
  height: 19px;
  flex: none;
  border: 0;
  border-radius: 999px;
  background: #e3ded7;
  cursor: pointer;
  transition: background 0.15s ease;
}

.switch span {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 15px;
  height: 15px;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 1px 3px rgba(23, 19, 15, 0.2);
  transition: transform 0.15s ease;
}

.switch.on { background: #171310; }
.switch.on span { transform: translateX(15px); }

.primary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  width: 100%;
  margin-top: 16px;
  padding: 12px 14px;
  border: 0;
  border-radius: 10px;
  background: #ff5c1a;
  color: #fff;
  font-size: 11.5px;
  font-weight: 850;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.15s ease;
}

.primary-btn:hover { background: #e95012; }
.primary-btn:active { transform: scale(0.99); }
.primary-btn:disabled { opacity: 0.55; cursor: not-allowed; }

.plan-area { min-width: 0; }

.plan-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.plan-head h2 {
  margin: 0;
  font-size: 22px;
  font-weight: 850;
  letter-spacing: -0.03em;
  color: #171310;
}

.plan-head-actions {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}

.option-count {
  margin-right: 2px;
  font-size: 9.5px;
  font-weight: 750;
  color: #a39b91;
}

.icon-btn {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 1px solid #e7e2da;
  border-radius: 8px;
  background: #fff;
  color: #6d665d;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.icon-btn:hover { border-color: #cfc7bb; color: #171310; }
.icon-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.icon-btn.danger:hover { border-color: #f0c8c4; color: #b44237; }

.loading-card,
.empty-plan {
  border: 1px solid #e7e2da;
  border-radius: 18px;
  background: #fff;
  padding: 44px 24px;
  text-align: center;
}

.loading-icon,
.empty-icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin: 0 auto 14px;
  border-radius: 14px;
  background: #f5f2ed;
  color: #c2541f;
}

.loading-card h3,
.empty-plan h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 850;
  letter-spacing: -0.02em;
  color: #171310;
}

.loading-card p,
.empty-sub {
  max-width: 42ch;
  margin: 7px auto 0;
  font-size: 11.5px;
  line-height: 1.55;
  color: #9a9389;
}

.loading-lines {
  max-width: 320px;
  margin: 22px auto 0;
  display: grid;
  gap: 6px;
}

.loading-lines i {
  display: block;
  height: 8px;
  border-radius: 999px;
  background: #f5f2ed;
  animation: pulse 1.4s ease-in-out infinite;
}

.loading-lines i:nth-child(2) { width: 78%; margin: 0 auto; }
.loading-lines i:nth-child(3) { width: 55%; margin: 0 auto; }

.estimate {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
  padding: 8px 12px;
  border: 1px solid #ece7df;
  border-radius: 10px;
  background: #fcfbf9;
}

.estimate span {
  font-size: 9.5px;
  font-weight: 650;
  color: #9a9389;
}

.estimate b {
  font-size: 14px;
  font-weight: 850;
  color: #171310;
}

.empty-plan .primary-btn {
  width: auto;
  min-width: 180px;
  margin: 16px auto 0;
}

.summary-card {
  overflow: hidden;
  border: 1px solid #e7e2da;
  border-radius: 18px;
  background: #fff;
}

.summary-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 18px 15px;
}

.summary-label {
  margin: 0;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #a39b91;
}

.summary-total {
  margin: 3px 0 0;
  font-size: 29px;
  font-weight: 850;
  letter-spacing: -0.04em;
  color: #171310;
}

.summary-sub {
  margin: 4px 0 0;
  font-size: 10px;
  color: #9a9389;
}

.budget-status {
  padding: 5px 8px;
  border-radius: 7px;
  font-size: 9px;
  font-weight: 800;
  white-space: nowrap;
}

.budget-status.within { background: #edf6f0; color: #2f6b4f; }
.budget-status.over { background: #fbeeea; color: #a34432; }

.summary-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid #f0ece6;
  background: #fcfbf9;
}

.summary-metrics div {
  padding: 10px 14px;
  border-right: 1px solid #f0ece6;
}

.summary-metrics div:last-child { border-right: 0; }

.summary-metrics span {
  display: block;
  font-size: 8.5px;
  font-weight: 750;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #a39b91;
}

.summary-metrics b {
  display: block;
  margin-top: 2px;
  font-size: 11.5px;
  font-weight: 850;
  color: #2c2822;
}

.inline-warning {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0 18px 14px;
  padding: 8px 10px;
  border: 1px solid #f0ddd6;
  border-radius: 8px;
  background: #fdf7f5;
  color: #8c4b2d;
  font-size: 9.5px;
  font-weight: 650;
}

.inline-warning button {
  margin-left: auto;
  border: 0;
  background: transparent;
  color: #b0451f;
  font-size: 9.5px;
  font-weight: 850;
  cursor: pointer;
  white-space: nowrap;
}

.health-note {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 18px 14px;
  font-size: 9.5px;
  font-weight: 650;
  color: #6f8f78;
}

.lock-note {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  padding: 7px 9px;
  border: 1px solid #e7e2da;
  border-radius: 8px;
  background: #fff;
  color: #8b847a;
  font-size: 9px;
  font-weight: 650;
}

.days {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

.day-card {
  border: 1px solid #e7e2da;
  border-radius: 14px;
  background: #fff;
  overflow: hidden;
}

.day-card > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 13px;
  border-bottom: 1px solid #f2eee8;
}

.day-title {
  display: flex;
  align-items: center;
  gap: 9px;
}

.day-num {
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  border-radius: 8px;
  background: #f5f2ed;
  color: #6d665d;
  font-size: 10px;
  font-weight: 850;
}

.day-title h3 {
  margin: 0;
  font-size: 11.5px;
  font-weight: 850;
  color: #171310;
}

.day-title p {
  margin: 1px 0 0;
  font-size: 9px;
  color: #a39b91;
}

.day-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.locked-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 7px;
  border-radius: 6px;
  background: #f5f2ed;
  color: #9a9389;
  font-size: 8.5px;
  font-weight: 750;
}

.meal-list { display: flex; flex-direction: column; }

.meal-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 13px;
  border-bottom: 1px solid #f7f4ef;
  cursor: pointer;
  transition: background 0.12s ease;
}

.meal-row:last-child { border-bottom: 0; }
.meal-row:hover { background: #fdfbf8; }

.meal-type {
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  flex: none;
  border-radius: 7px;
  background: #f7f4ef;
  color: #8b847a;
  font-size: 8px;
  font-weight: 850;
  letter-spacing: 0.04em;
}

.meal-copy {
  min-width: 0;
  flex: 1;
}

.meal-copy b {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10.5px;
  font-weight: 750;
  color: #2c2822;
}

.meal-copy small {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 8.5px;
  color: #a39b91;
}

.meal-price {
  flex: none;
  font-size: 10.5px;
  font-weight: 850;
  color: #2c2822;
}

.meal-actions { display: flex; gap: 3px; flex: none; }

.meal-actions .icon-btn {
  width: 26px;
  height: 26px;
}

.empty-day {
  padding: 14px;
  text-align: center;
  font-size: 9.5px;
  color: #a39b91;
}

.autopilot-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  margin-top: 12px;
  padding: 12px;
  border: 0;
  border-radius: 10px;
  background: #171310;
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}

.autopilot-btn:hover { background: #2c2822; }

@media (max-width: 960px) {
  .meal-layout { grid-template-columns: 1fr; }
  .setup-card { position: static; }
  .meal-head h1 { font-size: 26px; }
}

@media (max-width: 560px) {
  .meal-shell { padding: 12px 0 0; }
  .meal-head { margin-bottom: 16px; }
  .meal-head-actions { width: 100%; }
  .wallet-chip { flex: 1; }
  .summary-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .summary-metrics div:nth-child(2) { border-right: 0; }
  .summary-metrics div:nth-child(1),
  .summary-metrics div:nth-child(2) { border-bottom: 1px solid #f0ece6; }
  .plan-head h2 { font-size: 19px; }
  .meal-price { font-size: 10px; }
  .summary-total { font-size: 26px; }
}
</style>
