<template>
  <!-- Navbar Wrapper -->
  <nav 
    class="landing-nav fixed top-3 left-1/2 -translate-x-1/2 z-[60] w-[96%] max-w-[1540px] transition-all duration-500 rounded-full bg-white border border-[#e9e2d8] shadow-[0_10px_30px_rgba(20,17,14,.10)] py-2.5"
  >
    <div class="max-w-7xl mx-auto px-4 lg:px-10">
      <div class="flex justify-between items-center">
        <!-- Logo & Features Dropdown -->
        <div class="flex items-center gap-3 sm:gap-6">
          <NuxtLink to="/" class="flex items-center gap-3 group">
            <img :src="logoLight" alt="Erranders" class="landing-logo h-8 lg:h-8 w-auto object-contain transition-transform duration-500 group-hover:scale-105" />
          </NuxtLink>
          <button type="button" class="nav-location" @click="openPicker()">
            <span class="nav-location-pin"><MapPin class="h-4 w-4" aria-hidden="true" /></span>
            <span class="nav-location-copy"><small>DELIVERING TO</small><b>{{ institution?.shortName || 'Choose campus' }} <ChevronDown class="h-3 w-3" aria-hidden="true" /></b></span>
          </button>

          <!-- Features Dropdown (Desktop) -->
          <Menu as="div" class="relative hidden md:block">
            <MenuButton class="nav-features group flex cursor-pointer items-center gap-1.5 rounded-full border border-[#4a3628] bg-[#2a2019] px-3.5 py-2 text-xs font-bold text-[#f3c68f] transition-all hover:border-[#f26a2e]/60 hover:text-[#ffd6aa] focus:outline-none">
              <Sparkles class="h-3.5 w-3.5 text-parentPrimary" />
              <span>Features</span>
              <ChevronDown class="h-3.5 w-3.5 text-gray-400 transition-transform duration-200 group-data-[headlessui-state=open]:rotate-180" />
            </MenuButton>

            <Transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="transform scale-95 opacity-0 -translate-y-1"
              enter-to-class="transform scale-100 opacity-100 translate-y-0"
              leave-active-class="transition duration-150 ease-in"
              leave-from-class="transform scale-100 opacity-100 translate-y-0"
              leave-to-class="transform scale-95 opacity-0 -translate-y-1"
            >
              <MenuItems class="absolute left-1/2 mt-3 w-[22rem] origin-top -translate-x-1/2 rounded-2xl border border-gray-100 bg-white shadow-[0_20px_50px_-12px_rgba(15,23,42,0.18)] focus:outline-none z-[100]">
                <!-- Caret: ties the panel to the button that opened it. -->
                <div class="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 rounded-[3px] border-l border-t border-gray-100 bg-white"></div>
                <div class="relative px-4 py-3 flex items-center justify-between">
                  <p class="text-[10px] font-black uppercase tracking-wider text-gray-400">Student Platform Features</p>
                  <span class="text-[9px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">ALL SERVICES</span>
                </div>

                <div class="relative max-h-[70vh] space-y-0.5 overflow-y-auto p-2">
                  <!-- Custom Errands -->
                  <MenuItem v-slot="{ active }">
                    <NuxtLink to="/errands/custom" :class="[active ? 'bg-orange-50/80 scale-[0.99]' : 'hover:bg-gray-50', 'flex items-center gap-3 p-2.5 rounded-2xl transition-all group']">
                      <div class="w-9 h-9 rounded-xl bg-orange-100 text-parentPrimary flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                        <Zap class="w-4 h-4" />
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2">
                          <span class="text-xs font-bold text-gray-900 group-hover:text-parentPrimary transition-colors">Custom Errands</span>
                          <span class="text-[9px] font-bold text-orange-700 bg-orange-100/70 px-1.5 py-0.2 rounded-full">POPULAR</span>
                        </div>
                        <p class="text-[11px] text-gray-500 truncate mt-0.5">Pickups, deliveries, shopping & custom runs</p>
                      </div>
                    </NuxtLink>
                  </MenuItem>

                  <!-- Meal Autopilot -->
                  <MenuItem v-slot="{ active }">
                    <NuxtLink to="/dashboard/recurring-orders" :class="[active ? 'bg-purple-50/80 scale-[0.99]' : 'hover:bg-gray-50', 'flex items-center gap-3 p-2.5 rounded-2xl transition-all group']">
                      <div class="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                        <Repeat class="w-4 h-4" />
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2">
                          <span class="text-xs font-bold text-gray-900 group-hover:text-purple-700 transition-colors">Meal Autopilot</span>
                          <span class="text-[9px] font-bold text-purple-700 bg-purple-100/70 px-1.5 py-0.2 rounded-full">AUTOMATED</span>
                        </div>
                        <p class="text-[11px] text-gray-500 truncate mt-0.5">Automate daily breakfast & lunch delivery</p>
                      </div>
                    </NuxtLink>
                  </MenuItem>

                  <!-- Food & Vendors -->
                  <MenuItem v-slot="{ active }">
                    <NuxtLink to="/vendors" :class="[active ? 'bg-amber-50/80 scale-[0.99]' : 'hover:bg-gray-50', 'flex items-center gap-3 p-2.5 rounded-2xl transition-all group']">
                      <div class="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                        <Store class="w-4 h-4" />
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2">
                          <span class="text-xs font-bold text-gray-900 group-hover:text-amber-700 transition-colors">Food & Campus Vendors</span>
                        </div>
                        <p class="text-[11px] text-gray-500 truncate mt-0.5">Cafeteria food, meals, snacks & drinks</p>
                      </div>
                    </NuxtLink>
                  </MenuItem>

                  <!-- Group Orders -->
                  <MenuItem v-slot="{ active }">
                    <button
                      type="button"
                      @click="isStartGroupModalOpen = true"
                      :class="[active ? 'bg-emerald-50/80 scale-[0.99]' : 'hover:bg-gray-50', 'w-full text-left flex items-center gap-3 p-2.5 rounded-2xl transition-all group cursor-pointer']"
                    >
                      <div class="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                        <Users class="w-4 h-4" />
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2">
                          <span class="text-xs font-bold text-gray-900 group-hover:text-emerald-700 transition-colors">Start Group Order</span>
                          <span class="text-[9px] font-bold text-emerald-700 bg-emerald-100/70 px-1.5 py-0.2 rounded-full">SPLIT FEE</span>
                        </div>
                        <p class="text-[11px] text-gray-500 truncate mt-0.5">Order together with roomies & split delivery</p>
                      </div>
                    </button>
                  </MenuItem>

                  <!-- Wholesale Market Pool -->
                  <MenuItem v-slot="{ active }">
                    <NuxtLink to="/market-pool" :class="[active ? 'bg-blue-50/80 scale-[0.99]' : 'hover:bg-gray-50', 'flex items-center gap-3 p-2.5 rounded-2xl transition-all group']">
                      <div class="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                        <ShoppingBag class="w-4 h-4" />
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2">
                          <span class="text-xs font-bold text-gray-900 group-hover:text-blue-700 transition-colors">Wholesale Market Pool</span>
                          <span class="text-[9px] font-bold text-blue-700 bg-blue-100/70 px-1.5 py-0.2 rounded-full">SAVE 40%</span>
                        </div>
                        <p class="text-[11px] text-gray-500 truncate mt-0.5">Bulk staples & groceries at direct prices</p>
                      </div>
                    </NuxtLink>
                  </MenuItem>

                  <!-- Campus Services menu entry removed at the founder's request. -->

                  <!-- Barter Campus Trade -->
                  <MenuItem v-slot="{ active }">
                    <a href="https://decluttered.up.railway.app//" target="_blank" rel="noopener noreferrer" :class="[active ? 'bg-rose-50/80 scale-[0.99]' : 'hover:bg-gray-50', 'flex items-center gap-3 p-2.5 rounded-2xl transition-all group']">
                      <div class="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                        <ArrowLeftRight class="w-4 h-4" />
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2">
                          <span class="text-xs font-bold text-gray-900 group-hover:text-rose-700 transition-colors">Barter & Declutter</span>
                          <span class="text-[9px] font-bold text-rose-700 bg-rose-100/70 px-1.5 py-0.2 rounded-full">NEW</span>
                        </div>
                        <p class="text-[11px] text-gray-500 truncate mt-0.5">Buy, sell & swap pre-owned student gear</p>
                      </div>
                    </a>
                  </MenuItem>
                </div>
              </MenuItems>
            </Transition>
          </Menu>

          <NuxtLink to="/dashboard" class="nav-dashboard hidden md:inline-flex items-center px-3 py-2 text-[13px] font-semibold text-white/90 hover:text-[#f26a2e] transition-colors">Dashboard</NuxtLink>

          <!-- Campus Services pill removed at the founder's request; the tab still opens via /?tab=services. -->
        </div>
        
        <!-- Actions & Menu -->
        <div class="flex items-center gap-2 md:gap-4">
          <!-- Auth Links (Desktop Only) -->
          <div class="hidden md:flex items-center gap-3">
            <template v-if="!user">
              <!-- Manage Buttons for Guests -->
              <NuxtLink
                to="/dashboard/recurring-orders"
                title="Meal Autopilot"
                aria-label="Meal Autopilot"
                class="hidden group h-9 w-9 items-center justify-center rounded-full border border-orange-200 bg-orange-50 text-parentPrimary transition-all hover:-translate-y-0.5 hover:bg-orange-100 hover:shadow-sm"
              >
                <Repeat class="h-4 w-4 transition-transform group-hover:rotate-180" />
              </NuxtLink>
              <div class="hidden"></div>
              <NuxtLink to="/auth/login" class="px-5 py-2 text-sm font-medium text-gray-900 hover:text-parentPrimary transition-colors rounded-full hover:bg-gray-50 whitespace-nowrap" :class="{ 'nav-on-dark-text': showWhiteLogo }">
                Log In
              </NuxtLink>
              <NuxtLink to="/auth/register" class="px-4 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-full shadow-[0_4px_14px_0_rgba(0,0,0,0.1)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.15)] hover:bg-gray-800 transition-all whitespace-nowrap">
                Sign Up
              </NuxtLink>
            </template>
            <template v-else>
              <NuxtLink
                to="/dashboard/recurring-orders"
                title="Meal Autopilot"
                aria-label="Meal Autopilot"
                class="hidden group h-9 w-9 items-center justify-center rounded-full border border-orange-200 bg-orange-50 text-parentPrimary transition-all hover:-translate-y-0.5 hover:bg-orange-100 hover:shadow-sm"
              >
                <Repeat class="h-4 w-4 transition-transform group-hover:rotate-180" />
              </NuxtLink>
              <div class="hidden"></div>
              
              <!-- Streak Gamification UI -->
              <div v-if="user.currentStreak > 0" class="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 border border-orange-100 rounded-full cursor-help relative group" title="Your Errand Streak!">
                <span class="text-base leading-none">🔥</span>
                <span class="text-sm font-bold text-orange-600">{{ user.currentStreak }} Wk</span>
                <div v-if="user.freeDeliveryTokens > 0" class="absolute -top-2 -right-2 bg-green-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm">
                  🎟 {{ user.freeDeliveryTokens }}
                </div>
              </div>
              
            </template>
          </div>



          <NuxtLink
            v-if="isWrappedSeason"
            to="/wrapped"
            class="nav-wrapped hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#f26a2e] px-4 py-2.5 text-xs font-bold text-[#14110e] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#ff7f43] ml-2"
          >
            <Sparkles class="h-3.5 w-3.5 text-[#F26A2E]" aria-hidden="true" />
            Wrapped
          </NuxtLink>

          <!-- Cart Icon -->
          <NuxtLink to="/cart" class="nav-cart relative p-2.5 rounded-full bg-white/10 border border-white/20 hover:bg-white/20 transition-all flex items-center justify-center ml-2">
            <ShoppingCart class="w-5 h-5 text-white" />
            <span v-if="cartItemCount > 0" class="absolute top-0 right-0 bg-parentPrimary text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center translate-x-1/4 -translate-y-1/4 shadow-sm">
              {{ cartItemCount }}
            </span>
          </NuxtLink>

          <NuxtLink v-if="user" to="/dashboard" class="nav-avatar grid place-items-center w-10 h-10 rounded-full bg-[#f26a2e] text-[#14110e] text-sm font-black border-2 border-[#2a2019]">{{ (user.firstName?.[0] || user.email?.[0] || 'A').toUpperCase() }}</NuxtLink>

          <!-- Fresha-style Menu Dropdown (Desktop Only) -->
          <Menu as="div" class="relative hidden md:block">
            <MenuButton class="nav-menu flex items-center justify-center rounded-full bg-[#f26a2e] text-[#14110e] transition-all hover:bg-[#ff7f43] w-10 h-10 focus:outline-none ml-1">
              <MenuIcon class="w-5 h-5" />
            </MenuButton>
            <Transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="transform scale-95 opacity-0"
              enter-to-class="transform scale-100 opacity-100"
              leave-active-class="transition duration-150 ease-in"
              leave-from-class="transform scale-100 opacity-100"
              leave-to-class="transform scale-95 opacity-0"
            >
              <MenuItems class="absolute right-0 md:-right-2 mt-3 w-[calc(100vw-2rem)] sm:w-80 max-w-sm origin-top-right rounded-3xl bg-white/80 backdrop-blur-3xl shadow-[0_30px_60px_rgba(0,0,0,0.12)] border border-white/50 focus:outline-none z-[100] overflow-hidden">
                <!-- User Section -->
                <div v-if="user" class="px-5 py-4 bg-gradient-to-br from-gray-50 to-white border-b border-gray-100/50 flex items-center gap-4">
                  <div class="w-10 h-10 rounded-full bg-parentPrimary text-white flex items-center justify-center font-bold text-lg shadow-inner">
                    {{ user.firstName?.[0] || user.email?.[0] }}
                  </div>
                  <div>
                    <p class="text-sm font-bold text-gray-400 uppercase mb-0.5">Signed in</p>
                    <p class="text-sm font-black text-gray-900 truncate">{{ user.firstName }} {{ user.lastName }}</p>
                  </div>
                </div>
                
                <div class="p-4 grid grid-cols-2 gap-2">
                  <!-- Services Section -->
                  <div class="col-span-2 text-[10px] font-black text-gray-400 uppercase mb-1 mt-3 px-2">Services</div>

                  <MenuItem v-slot="{ active }">
                    <NuxtLink to="/errands/custom" :class="[active ? 'bg-orange-50 scale-95' : 'bg-orange-50/30 hover:bg-orange-50', 'group flex items-center gap-3 rounded-2xl p-3 col-span-2 transition-all border border-orange-100/50']">
                      <div class="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                        <Zap class="w-4 h-4 text-parentPrimary" />
                      </div>
                      <div class="flex-1">
                        <span class="block text-sm font-bold text-gray-900">Custom Errand</span>
                        <span class="block text-[10px] text-gray-500 font-medium">Request anything you need</span>
                      </div>
                    </NuxtLink>
                  </MenuItem>

                  <MenuItem v-slot="{ active }">
                    <button @click="isBookingModalOpen = true" :class="[active ? 'bg-gray-100 scale-95' : 'bg-gray-50/50 hover:bg-gray-100/50', 'group flex items-center gap-3 rounded-2xl p-3 transition-all text-left']">
                      <Calendar class="w-4 h-4 text-gray-600" />
                      <span class="text-sm font-bold text-gray-700">Bookings</span>
                    </button>
                  </MenuItem>

                  <MenuItem v-slot="{ active }">
                    <button @click="isOrderModalOpen = true" :class="[active ? 'bg-gray-100 scale-95' : 'bg-gray-50/50 hover:bg-gray-100/50', 'group flex items-center gap-3 rounded-2xl p-3 transition-all text-left']">
                      <Package class="w-4 h-4 text-gray-600" />
                      <span class="text-sm font-bold text-gray-700">Orders</span>
                    </button>
                  </MenuItem>

                  <MenuItem v-slot="{ active }">
                    <button
                      type="button"
                      @click="isStartGroupModalOpen = true"
                      :class="[active ? 'bg-gray-100 scale-95' : 'bg-gray-50/50 hover:bg-gray-100/50', 'group flex items-center gap-3 rounded-2xl p-3 transition-all text-left cursor-pointer']"
                    >
                      <Users class="w-4 h-4 text-gray-600" />
                      <span class="text-sm font-bold text-gray-700">Group Order</span>
                    </button>
                  </MenuItem>

                  <MenuItem v-slot="{ active }">
                    <NuxtLink to="/market-pool" :class="[active ? 'bg-gray-100 scale-95' : 'bg-gray-50/50 hover:bg-gray-100/50', 'group flex items-center gap-3 rounded-2xl p-3 transition-all text-left']">
                      <ShoppingBag class="w-4 h-4 text-gray-600" />
                      <span class="text-sm font-bold text-gray-700">Market Pool</span>
                    </NuxtLink>
                  </MenuItem>

                  <MenuItem v-slot="{ active }">
                    <NuxtLink to="/dashboard/recurring-orders" :class="[active ? 'bg-orange-50 scale-95' : 'bg-gray-50/50 hover:bg-orange-50/50', 'group flex items-center gap-3 rounded-2xl p-3 col-span-2 transition-all border border-transparent hover:border-orange-100/50 text-left']">
                      <div class="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-parentPrimary">
                        <Repeat class="w-4 h-4" />
                      </div>
                      <div class="flex-1">
                        <span class="block text-sm font-bold text-gray-900 group-hover:text-parentPrimary transition-colors">Meal Autopilot</span>
                        <span class="block text-[10px] text-gray-500 font-medium">Set your meals on a weekly schedule</span>
                      </div>
                    </NuxtLink>
                  </MenuItem>

                  <MenuItem v-slot="{ active }">
                    <a href="https://decluttered.up.railway.app//" target="_blank" rel="noopener noreferrer" :class="[active ? 'bg-orange-50 scale-95' : 'bg-orange-50/40 hover:bg-orange-50', 'group flex items-center gap-3 rounded-2xl p-3 col-span-2 transition-all border border-orange-200/50 text-left']">
                      <div class="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-[#FF5C1A]">
                        <ArrowLeftRight class="w-4 h-4" />
                      </div>
                      <div class="flex-1">
                        <div class="flex items-center gap-1.5">
                          <span class="block text-sm font-bold text-gray-900 group-hover:text-[#FF5C1A] transition-colors">Barter Campus Trade</span>
                          <span class="text-[9px] bg-[#FF5C1A] text-white font-black px-1.5 py-0.2 rounded-full">NEW</span>
                        </div>
                        <span class="block text-[10px] text-gray-500 font-medium">Buy, sell &amp; swap student items</span>
                      </div>
                    </a>
                  </MenuItem>

                  <!-- Partners & Actions -->
                  <div class="col-span-2 text-[10px] font-black text-gray-400 uppercase mb-1 mt-3 px-2">Partner with us</div>
                  
                  <MenuItem v-slot="{ active }">
                    <a href="https://vendor.erranders.org/auth/register" :class="[active ? 'bg-gray-900 text-white scale-95' : 'bg-gray-800 text-white hover:bg-gray-900', 'group flex items-center justify-center gap-2 rounded-2xl p-3 transition-all shadow-sm']">
                      <Store class="w-4 h-4" />
                      <span class="text-sm font-bold">Vendor</span>
                    </a>
                  </MenuItem>

                  <MenuItem v-slot="{ active }">
                    <a href="https://dispatch.erranders.org/auth/register" :class="[active ? 'bg-gray-900 text-white scale-95' : 'bg-gray-800 text-white hover:bg-gray-900', 'group flex items-center justify-center gap-2 rounded-2xl p-3 transition-all shadow-sm']">
                      <Bike class="w-4 h-4" />
                      <span class="text-sm font-bold">Errand Ninja</span>
                    </a>
                  </MenuItem>
                </div>

                <!-- Footer Auth / Account -->
                <div class="p-3 bg-gray-50/80 border-t border-gray-100 flex flex-col gap-2">
                  <template v-if="!user">
                    <div class="grid grid-cols-2 gap-2">
                      <MenuItem v-slot="{ active }">
                        <NuxtLink to="/auth/login" :class="[active ? 'bg-white scale-95' : 'bg-transparent hover:bg-white', 'flex justify-center rounded-xl py-2.5 text-sm font-bold text-gray-900 transition-all border border-transparent hover:border-gray-200']">
                          Log in
                        </NuxtLink>
                      </MenuItem>
                      <MenuItem v-slot="{ active }">
                        <NuxtLink to="/auth/register" :class="[active ? 'bg-parentPrimary scale-95' : 'bg-gray-900 hover:bg-parentPrimary', 'flex justify-center rounded-xl py-2.5 text-sm font-bold text-white transition-all shadow-sm']">
                          Sign up
                        </NuxtLink>
                      </MenuItem>
                    </div>
                  </template>
                  <template v-else>
                    <div class="grid grid-cols-2 gap-2">
                      <MenuItem v-slot="{ active }">
                        <NuxtLink to="/dashboard" :class="[active ? 'bg-white scale-95' : 'bg-transparent hover:bg-white', 'flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-gray-900 transition-all border border-transparent hover:border-gray-200']">
                          <LayoutDashboard class="w-3.5 h-3.5" />
                          Dashboard
                        </NuxtLink>
                      </MenuItem>
                      <MenuItem v-slot="{ active }">
                        <button @click="handleLogout" :class="[active ? 'bg-white scale-95' : 'bg-transparent hover:bg-white', 'flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-rose-600 transition-all border border-transparent hover:border-rose-100']">
                          <LogOut class="w-3.5 h-3.5" />
                          Log out
                        </button>
                      </MenuItem>
                    </div>
                  </template>
                </div>

              </MenuItems>
            </Transition>
          </Menu>

          <!-- Mobile Menu Trigger Button (Mobile Only: md:hidden) -->
          <button 
            type="button"
            @click="isMobileMenuOpen = true"
            class="md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-[#f26a2e] text-[#14110e] active:scale-90 transition-transform ml-1 focus:outline-none"
            aria-label="Open Mobile Menu"
          >
            <MenuIcon class="w-5 h-5 text-[#14110e]" />
          </button>

        </div>
      </div>

    </div>

    <!-- Full-Screen Mobile Menu Drawer (Teleported to Body) -->
    <Teleport to="body">
      <Transition enter-active-class="transition duration-200 ease-out" enter-from-class="opacity-0 translate-y-2" enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-150 ease-in" leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-2">
        <div v-if="isMobileMenuOpen" class="mm-shell">
          <header class="mm-header">
            <NuxtLink to="/" class="mm-logo" @click="closeMobileMenu"><img src="@/assets/img/logo-light-white.png" alt="Erranders" /></NuxtLink>
            <div class="mm-header-actions">
              <NuxtLink to="/cart" class="mm-round" aria-label="Cart" @click="closeMobileMenu"><ShoppingCart class="h-4 w-4" /><span v-if="cartItemCount">{{ cartItemCount }}</span></NuxtLink>
              <NuxtLink v-if="user" to="/dashboard" class="mm-avatar" @click="closeMobileMenu">{{ (user.firstName?.[0] || user.email?.[0] || 'A').toUpperCase() }}</NuxtLink>
              <button type="button" class="mm-round mm-close" aria-label="Close menu" @click="closeMobileMenu"><X class="h-5 w-5" /></button>
            </div>
          </header>

          <button type="button" class="mm-location" @click="closeMobileMenu(); openPicker()">
            <span class="mm-pin"><MapPin class="h-4 w-4" /></span>
            <span><small>DELIVERING TO</small><b>{{ institution?.shortName || 'Choose campus' }} <ChevronDown class="h-3 w-3" /></b></span>
            <em>Change <ArrowRight class="h-3.5 w-3.5" /></em>
          </button>

          <div class="mm-scroll">
            <div v-if="user" class="mm-signed">
              <span class="mm-signed-avatar">{{ (user.firstName?.[0] || 'A').toUpperCase() }}</span>
              <div><small>SIGNED IN</small><b>{{ `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email }}</b></div>
            </div>

            <NuxtLink v-if="isWrappedSeason" to="/wrapped" class="mm-wrapped" @click="closeMobileMenu"><Sparkles class="h-4 w-4" /> Erranders Wrapped <ArrowRight class="h-4 w-4" /></NuxtLink>

            <p class="mm-label">SERVICES</p>
            <div class="mm-services">
              <NuxtLink to="/errands/custom" @click="closeMobileMenu"><span class="mm-icon is-amber"><Zap class="h-4 w-4" /></span><b>Custom Errands</b><small>Popular</small></NuxtLink>
              <NuxtLink to="/dashboard/recurring-orders" @click="closeMobileMenu"><span class="mm-icon is-purple"><Repeat class="h-4 w-4" /></span><b>Meal Autopilot</b><small>Automated</small></NuxtLink>
              <NuxtLink to="/vendors" @click="closeMobileMenu"><span class="mm-icon is-yellow"><Store class="h-4 w-4" /></span><b>Food &amp; Vendors</b></NuxtLink>
              <button type="button" @click="openStartGroupFromMobile"><span class="mm-icon is-green"><Users class="h-4 w-4" /></span><b>Group Order</b><small>Split fee</small></button>
              <NuxtLink to="/market-pool" @click="closeMobileMenu"><span class="mm-icon is-blue"><ShoppingBag class="h-4 w-4" /></span><b>Market Pool</b><small>Save 40%</small></NuxtLink>
              <a href="https://decluttered.up.railway.app//" target="_blank" rel="noopener noreferrer" @click="closeMobileMenu"><span class="mm-icon is-pink"><ArrowLeftRight class="h-4 w-4" /></span><b>Barter &amp; Declutter</b><small>New</small></a>
            </div>

            <p class="mm-label">YOUR ACTIVITY</p>
            <div class="mm-activity">
              <button type="button" @click="openBookingModalFromMobile"><Calendar class="h-4 w-4" /> Bookings</button>
              <button type="button" @click="openOrderModalFromMobile"><Package class="h-4 w-4" /> Orders</button>
            </div>

            <p class="mm-label">PARTNER WITH US</p>
            <div class="mm-partners">
              <a href="https://vendor.erranders.org/auth/register"><Store class="h-4 w-4" /> Vendor</a>
              <a href="https://dispatch.erranders.org/auth/register"><Bike class="h-4 w-4" /> Errand Ninja</a>
            </div>

            <div class="mm-footer">
              <NuxtLink v-if="user" to="/dashboard" @click="closeMobileMenu"><LayoutDashboard class="h-4 w-4" /> Dashboard</NuxtLink>
              <NuxtLink v-else to="/auth/login" @click="closeMobileMenu"><User class="h-4 w-4" /> Log in</NuxtLink>
              <button v-if="user" type="button" @click="handleLogoutFromMobile"><LogOut class="h-4 w-4" /> Log out</button>
              <NuxtLink v-else to="/auth/register" @click="closeMobileMenu">Sign up</NuxtLink>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <CoreManageBookingModal :isOpen="isBookingModalOpen" @close="isBookingModalOpen = false" />
    <CoreManageOrderModal :isOpen="isOrderModalOpen" @close="isOrderModalOpen = false" />
    <CoreStartGroupOrderModal :isOpen="isStartGroupModalOpen" @close="isStartGroupModalOpen = false" />
    <CoreLogoutModal :isOpen="isLogoutModalOpen" @close="isLogoutModalOpen = false" />
  </nav>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import logoLight from '@/assets/img/logo-light.png'
import logoLightWhite from '@/assets/img/logo-light-white.png'
import { Menu, MenuButton, MenuItems, MenuItem } from '@headlessui/vue'
import { useUser } from "@/composables/modules/auth/user"
import { useCart } from "@/composables/modules/cart"
import { 
  Home, User, LogOut, Menu as MenuIcon, Filter, ChevronDown, ShoppingCart, 
  Info, Zap, Package, Calendar, Store, Bike, LayoutDashboard, Repeat, Users, 
  ShoppingBag, ArrowLeftRight, X, ChevronRight, ArrowRight, Sparkles, Sun, Moon, MapPin
} from 'lucide-vue-next'
import { useRoute } from 'vue-router'
import { useGlobalFilter } from '@/composables/core/useGlobalFilter'
import { useInstitution } from '@/composables/useInstitution'

const isBookingModalOpen = ref(false)
const isOrderModalOpen = ref(false)
const isStartGroupModalOpen = ref(false)
const isMobileMenuOpen = ref(false)
const scrolled = ref(false)

const $route = useRoute()

// /black-friday opens on a dark hero: use the white wordmark while the bar is transparent.
// Every other route now opens on a light surface, so the normal wordmark and white bar apply.
const showWhiteLogo = computed(() => {
  // /black-friday is the only route that opens on a dark hero.
  const onBlackFridayPage =
    $route.path === '/black-friday' || $route.path.startsWith('/black-friday/');
  return onBlackFridayPage && !scrolled.value;
})
const { user, logOut } = useUser()

const { itemCount: cartItemCount } = useCart()
const { institution, openPicker } = useInstitution()
const { globalFilter, setFilter, globalFiltersList, fetchCategories } = useGlobalFilter()

const isWrappedSeason = computed(() => new Date().getMonth() === 11)

const activeFilterLabel = computed(() => {
  const list = globalFiltersList.value || globalFiltersList
  const f = list.find((f: any) => f.keyword === globalFilter.value)
  return f ? f.label : ''
})

const activeFilterIcon = computed(() => {
  const list = globalFiltersList.value || globalFiltersList
  const f = list.find((f: any) => f.keyword === globalFilter.value)
  return f ? f.icon : ''
})

const isLogoutModalOpen = ref(false)

const handleLogout = () => {
  isLogoutModalOpen.value = true
}

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

const openBookingModalFromMobile = () => {
  closeMobileMenu()
  isBookingModalOpen.value = true
}

const openOrderModalFromMobile = () => {
  closeMobileMenu()
  isOrderModalOpen.value = true
}

const openStartGroupFromMobile = () => {
  closeMobileMenu()
  isStartGroupModalOpen.value = true
}

const handleLogoutFromMobile = () => {
  closeMobileMenu()
  handleLogout()
}

// Lock body scrolling when mobile full-screen menu is open
watch(isMobileMenuOpen, (isOpen) => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = isOpen ? 'hidden' : ''
  }
})

// Close mobile menu on page route change
watch(() => $route.fullPath, () => {
  isMobileMenuOpen.value = false
})

const handleScroll = () => {
  scrolled.value = window.scrollY > 20
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  fetchCategories()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
})
</script>

<style scoped>
/*
 * NAVBAR — dark mode.
 *
 * The bar was built for a light page: a dark logo, near-white buttons, a black Sign Up pill. On a dark
 * background the logo disappeared, the pill buttons matched the page, and the labels went grey.
 */
html.dark .landing-logo {
  filter: brightness(0) invert(1);
}

/* Pill actions read as surfaces, not as holes in the page. */
html.dark nav a.rounded-full,
html.dark nav button.rounded-full {
  background: var(--card) !important;
  border-color: var(--line) !important;
  color: var(--ink) !important;
}

html.dark nav a.rounded-full:hover,
html.dark nav button.rounded-full:hover {
  border-color: var(--accent) !important;
  color: var(--accent) !important;
}

/* The black Sign Up pill is invisible on near-black; the accent carries it instead. */
html.dark nav a.bg-gray-900 {
  background: var(--accent) !important;
  color: #fff !important;
}

/* Plain text links. */
html.dark nav a {
  color: var(--ink);
}

/* The Features and Campus Services pills keep their tint but need a readable label. */
html.dark nav a.bg-gray-50\/90,
html.dark nav button.bg-gray-50\/90,
html.dark nav a.bg-emerald-50\/70 {
  background: var(--card) !important;
  border-color: var(--line) !important;
  color: var(--ink) !important;
}

/* The switch: one button, both glyphs, CSS decides which is visible. */
.theme-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  cursor: pointer;
}

.theme-switch:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.theme-switch .glyph-sun {
  display: none;
}

html.dark .theme-switch .glyph-moon {
  display: none;
}

html.dark .theme-switch .glyph-sun {
  display: block;
}

.nav-on-dark-text {
  color: #fff !important;
}

.nav-on-dark-text:hover {
  color: #f5d48a !important;
}


/* ===== 2026 navigation shell ===== */
.landing-nav :deep(a), .landing-nav :deep(button) { text-decoration: none; }
.landing-nav :deep(.nav-dashboard) { color: rgba(255,255,255,.92); }
.nav-location { display: inline-flex; align-items: center; gap: 8px; border: 1px solid rgba(242,106,46,.35); border-radius: 999px; background: #211810; padding: 5px 11px 5px 6px; color: #fff; }
.nav-location:hover { border-color: #f26a2e; }
.nav-location-pin { display: grid; place-items: center; width: 27px; height: 27px; border-radius: 999px; background: #f26a2e; color: #14110e; }
.nav-location-copy { display: flex; flex-direction: column; align-items: flex-start; line-height: 1.1; }
.nav-location-copy small { color: #f26a2e; font-size: 6.5px; font-weight: 900; letter-spacing: .13em; }
.nav-location-copy b { display: flex; align-items: center; gap: 3px; margin-top: 2px; color: #fff; font-size: 10px; font-weight: 800; }
@media (max-width: 767px) {
  .landing-nav { top: 10px; width: calc(100% - 24px); padding: 7px 9px; }
  .landing-nav .landing-logo { height: 25px; }
  .nav-location { display: none; }
  .nav-location-pin { width: 24px; height: 24px; }
  .nav-location-copy small { font-size: 5.5px; }
  .nav-location-copy b { font-size: 8.5px; }
  .nav-cart { margin-left: 0; }
  .nav-avatar { width: 35px !important; height: 35px !important; }
}


/* ===== Mobile navigation sheet ===== */
.mm-shell { position: fixed; inset: 0; z-index: 120; display: flex; flex-direction: column; overflow: hidden; background: #fbf8f3; color: #14110e; }
.mm-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 10px 10px 0; border-radius: 999px; background: #14110e; padding: 9px 10px 9px 16px; }
.mm-logo img { display: block; width: 102px; height: auto; }
.mm-header-actions { display: flex; align-items: center; gap: 6px; }
.mm-round { position: relative; display: grid; place-items: center; width: 34px; height: 34px; border: 1px solid rgba(255,255,255,.2); border-radius: 999px; background: rgba(255,255,255,.06); color: #fff; }
.mm-round > span { position: absolute; top: -4px; right: -4px; display: grid; place-items: center; width: 14px; height: 14px; border-radius: 999px; background: #f26a2e; color: #14110e; font-size: 7px; font-weight: 900; }
.mm-close { border-color: #f26a2e; background: #f26a2e; color: #14110e; }
.mm-avatar { display: grid; place-items: center; width: 34px; height: 34px; border: 2px solid rgba(242,106,46,.5); border-radius: 999px; background: #f26a2e; color: #14110e; font-size: 11px; font-weight: 900; }
.mm-location { display: flex; align-items: center; gap: 9px; width: calc(100% - 20px); margin: 6px 10px 0; border: 0; background: #211810; padding: 10px 12px; color: #fff; text-align: left; }
.mm-location > span:nth-child(2) { display: flex; flex-direction: column; line-height: 1.15; }
.mm-pin { display: grid; place-items: center; width: 27px; height: 27px; border-radius: 999px; background: #f26a2e; color: #14110e; }
.mm-location small { color: #f26a2e; font-size: 6px; font-weight: 900; letter-spacing: .13em; }
.mm-location b { display: flex; align-items: center; gap: 3px; margin-top: 2px; font-size: 10px; font-weight: 800; }
.mm-location em { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; border-radius: 999px; background: #f26a2e; padding: 7px 10px; color: #14110e; font-size: 8px; font-style: normal; font-weight: 900; }
.mm-scroll { flex: 1; overflow-y: auto; padding: 18px 14px 28px; }
.mm-signed { display: flex; align-items: center; gap: 10px; padding: 0 2px 14px; }
.mm-signed-avatar { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 999px; background: #f26a2e; color: #14110e; font-size: 13px; font-weight: 900; }
.mm-signed small { display: block; color: #8b8074; font-size: 7px; font-weight: 800; letter-spacing: .12em; }
.mm-signed b { display: block; margin-top: 2px; font-size: 15px; font-weight: 900; }
.mm-wrapped { display: flex; align-items: center; gap: 7px; margin-bottom: 18px; border-radius: 8px; background: #f26a2e; padding: 12px 14px; color: #14110e; font-size: 11px; font-weight: 900; text-decoration: none; }
.mm-wrapped svg:last-child { margin-left: auto; }
.mm-label { margin: 18px 0 8px; color: #8d8174; font-size: 7px; font-weight: 900; letter-spacing: .13em; }
.mm-services { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.mm-services > a, .mm-services > button { display: flex; flex-direction: column; align-items: flex-start; min-height: 86px; border: 1px solid #e8ded2; border-radius: 9px; background: #fffdf9; padding: 10px; color: #14110e; text-decoration: none; text-align: left; }
.mm-services b { margin-top: 8px; font-size: 10px; font-weight: 800; }
.mm-services small { margin-top: 2px; border-radius: 999px; background: #fff0e5; padding: 2px 5px; color: #b34c21; font-size: 6px; font-weight: 800; }
.mm-icon { display: grid; place-items: center; width: 27px; height: 27px; border-radius: 7px; }
.mm-icon.is-amber { background: #fff1df; color: #e7721c; }
.mm-icon.is-purple { background: #f3eaff; color: #8b4bc4; }
.mm-icon.is-yellow { background: #fff5d8; color: #b78518; }
.mm-icon.is-green { background: #e8f7ec; color: #297a46; }
.mm-icon.is-blue { background: #e8f1ff; color: #356fa7; }
.mm-icon.is-pink { background: #ffe8ec; color: #c6475c; }
.mm-activity, .mm-partners { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.mm-activity button, .mm-activity a, .mm-partners a { display: flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid #e5dbce; border-radius: 8px; background: #fffdf9; padding: 11px 8px; color: #14110e; font-size: 10px; font-weight: 800; text-decoration: none; }
.mm-partners a { border-color: #14110e; background: #14110e; color: #fff; }
.mm-footer { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 20px; border-top: 1px solid #e5dbce; padding-top: 13px; }
.mm-footer a, .mm-footer button { display: inline-flex; align-items: center; gap: 5px; border: 0; background: transparent; color: #14110e; font-size: 10px; font-weight: 800; text-decoration: none; }
.mm-footer button { color: #d34e5c; }


/* Light navigation shell */
.landing-nav { background: #fff !important; border-color: #e9e2d8 !important; color: #14110e; }
.nav-location { border-color: #f0c3a6; background: #fff7f2; color: #14110e; }
.nav-location-copy b { color: #14110e; }
.nav-location-copy small { color: #c25622; }
.nav-features { border-color: #e5ddd2 !important; background: #f7f3ed !important; color: #4e4237 !important; }
.nav-features:hover { border-color: #f0b897 !important; color: #b84c1e !important; }
.nav-dashboard { color: #3d332b !important; }
.nav-dashboard:hover { color: #e46432 !important; }
.nav-cart { background: #f6f2ec !important; border-color: #e7dfd4 !important; }
.nav-cart svg { color: #27211c !important; }
.nav-wrapped { color: #fff !important; }
.nav-menu { color: #15100c; }
.landing-nav :deep(.nav-on-dark-text) { color: #3d332b !important; }
</style>
