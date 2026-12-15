<template>
  <div class="app-shell min-h-screen [--color-parent-primary:#f26a2e] bg-white flex flex-col lg:flex-row selection:bg-[#FF5C1A]/15 selection:text-[#FF5C1A] w-full overflow-x-hidden pt-safe">
    <!-- <CorePromoBanner /> -->
    <FullScreenLoader></FullScreenLoader>
    <Toast ref="toastRef"></Toast>
    <!-- Mounted at the layout so a call reaches the user wherever they are. -->
    <CallOverlay />

    <!-- Desktop Sidebar: ID Badge + Full Navigation -->
    <aside
      class="app-aside hidden lg:flex flex-col h-[calc(100vh-2rem)] fixed left-4 top-4 bottom-4 z-50 transition-[width] duration-200"
      :class="isSidebarCollapsed ? 'side-rail w-[84px]' : 'w-[252px]'"
    >
      <div class="h-full bg-[#FAF8F5] rounded-2xl flex flex-col overflow-hidden border border-[#E7E2DA] relative">

        <!-- Brand row -->
        <div
          class="pt-4 pb-3 flex items-center justify-between gap-2"
          :class="isSidebarCollapsed ? 'flex-col px-2' : 'px-4'"
        >
          <NuxtLink to="/" class="flex items-center gap-2 min-w-0">
            <img src="@/assets/img/logo-light.png" class="h-9 w-auto shrink-0" />
          </NuxtLink>
          <div class="flex items-center gap-2 shrink-0">
            <span v-if="!isSidebarCollapsed" class="relative flex h-2 w-2">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <button
              type="button"
              @click="toggleSidebarCollapsed"
              :title="isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
              :aria-label="isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
              class="w-8 h-8 rounded-lg bg-white border border-[#E7E2DA] text-[#6B655D] hover:text-[#171310] hover:border-[#FF5C1A]/40 flex items-center justify-center transition-colors"
            >
              <ChevronsRight v-if="isSidebarCollapsed" class="w-4 h-4" />
              <ChevronsLeft v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Unified Scroll Body so short desktop viewports never clip nav items -->
        <div class="flex-1 overflow-y-auto overscroll-contain hide-scrollbar flex flex-col">
          <!-- ID Badge card -->
          <div class="rail-hide mx-4 mb-3 rounded-xl bg-white border border-[#E7E2DA] p-3.5 shrink-0">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-lg bg-[#171310] text-white flex items-center justify-center font-bold text-sm uppercase shrink-0">
                {{ userInitials }}
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-[13px] font-bold text-[#171310] truncate leading-tight">{{ userDisplayName }}</p>
                <p class="ff-mono text-[9.5px] font-bold text-[#FF5C1A] tracking-[0.1em] mt-0.5">STUDENT · VERIFIED</p>
              </div>
            </div>

            <!-- Campus quick switch -->
            <button
              type="button"
              @click="openPicker"
              class="rail-hide w-full flex items-center justify-between gap-2 p-2 rounded-lg bg-[#FAF8F5] border border-[#E7E2DA] hover:border-[#FF5C1A]/40 transition-all text-left my-2.5 group"
            >
              <div class="flex items-center gap-2 min-w-0">
                <MapPin class="w-3.5 h-3.5 text-[#FF5C1A] shrink-0" />
                <span class="text-[11px] font-bold text-[#171310] truncate">{{ currentCampusLabel }}</span>
              </div>
              <span class="text-[10px] font-bold text-[#FF5C1A] group-hover:underline shrink-0">Switch</span>
            </button>

            <!-- Mode switcher: dispatch stamps -->
            <div class="rail-hide grid grid-cols-2 gap-1.5 bg-[#FAF8F5] p-1 rounded-xl border border-[#E7E2DA]">
              <button
                @click="setMode('errands')"
                class="py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-1.5"
                :class="mode === 'errands' ? 'bg-[#171310] text-white shadow-xs' : 'text-[#6B655D] hover:text-[#171310]'"
              >
                <Package class="w-3.5 h-3.5" :class="mode === 'errands' ? 'text-[#FF5C1A]' : ''" />
                Errands
              </button>
              <button
                @click="setMode('services')"
                class="py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-1.5"
                :class="mode === 'services' ? 'bg-[#171310] text-white shadow-xs' : 'text-[#6B655D] hover:text-[#171310]'"
              >
                <Scissors class="w-3.5 h-3.5" :class="mode === 'services' ? 'text-[#FF5C1A]' : ''" />
                Services
              </button>
            </div>
          </div>

          <!-- Manifest Navigation -->
          <nav class="relative z-10 px-4 pb-2 space-y-0.5">
            <TransitionGroup name="nav-list" tag="div" class="space-y-0.5 relative">
              <NuxtLink
                v-for="item in activeNavItems"
                :key="item.path"
                :to="item.path"
                :title="item.label"
                :aria-label="item.label"
                class="flex items-center gap-3 pl-3.5 pr-3 py-2.5 rounded-xl text-[13px] font-bold transition-all relative"
                :class="isActive(item.path)
                  ? 'bg-white text-[#171310] shadow-[0_1px_3px_rgba(23,19,16,0.06)]'
                  : 'text-[#7C756D] hover:text-[#171310] hover:bg-white/70'"
              >
                <span
                  class="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full transition-colors"
                  :class="isActive(item.path) ? 'bg-[#FF5C1A]' : 'bg-transparent'"
                ></span>
                <component :is="item.icon" class="w-[18px] h-[18px] shrink-0" :class="isActive(item.path) ? 'text-[#FF5C1A]' : ''"></component>
                <span class="rail-hide flex-1">{{ item.label }}</span>
                <span class="rail-hide ff-mono text-[9px] font-bold opacity-40">{{ item.code }}</span>
              </NuxtLink>
            </TransitionGroup>
          </nav>

          <!-- Shared bottom nav -->
          <div class="mt-auto px-4 pt-3 pb-4 border-t border-dashed border-[#E7E2DA] space-y-0.5">
            <NuxtLink
              v-for="item in sharedNavItems"
              :key="item.path"
              :to="item.path"
              :title="item.label"
              :aria-label="item.label"
              class="flex items-center gap-3 pl-3.5 pr-3 py-2.5 rounded-xl text-[13px] font-bold transition-all relative"
              :class="isActive(item.path)
                ? 'bg-white text-[#171310] shadow-[0_1px_3px_rgba(23,19,16,0.06)]'
                : 'text-[#7C756D] hover:text-[#171310] hover:bg-white/70'"
            >
              <span
                class="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full transition-colors"
                :class="isActive(item.path) ? 'bg-[#FF5C1A]' : 'bg-transparent'"
              ></span>
              <component :is="item.icon" class="w-[18px] h-[18px] shrink-0" :class="isActive(item.path) ? 'text-[#FF5C1A]' : ''"></component>
              <span class="rail-hide flex-1">{{ item.label }}</span>
              <span class="rail-hide ff-mono text-[9px] font-bold opacity-40">{{ item.code }}</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </aside>

    <!-- Mobile Header -->
    <header class="app-bar lg:hidden bg-white/95 backdrop-blur-2xl border-b border-gray-100 sticky top-0 z-40 w-full shrink-0">
      <div class="flex items-center justify-between px-4 py-3 sm:py-4">
        
        <!-- Left: Menu & Logo -->
        <div class="flex items-center gap-3">
          <button
            v-if="isDashboard"
            @click="isMobileSidebarOpen = true"
            class="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center border border-gray-50 hover:bg-gray-100 transition-colors active:scale-95"
          >
            <Menu class="w-5 h-5 text-gray-700" />
          </button>
          <div v-else @click="router.back()" class="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center border border-gray-50 cursor-pointer active:scale-95 transition-colors">
            <ArrowLeft class="w-5 h-5 text-gray-700"></ArrowLeft>
          </div>
          
          <NuxtLink to="/" class="flex items-center" v-if="isDashboard">
            <img src="@/assets/img/logo-light.png" class="h-6 sm:h-7 w-auto object-contain" alt="Errandr Logo" />
          </NuxtLink>
          <span v-else class="text-base sm:text-lg font-bold text-gray-900 tracking-tight">{{ pageTitle }}</span>
        </div>

        <!-- Right: Actions -->
        <div class="flex items-center gap-2 sm:gap-3">
          <!-- Mobile Campus Pill -->
          <button
            type="button"
            @click="openPicker"
            class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E2DA] text-[11px] font-bold text-[#171310] active:scale-95 transition-all max-w-[125px]"
          >
            <MapPin class="w-3 h-3 text-[#FF5C1A] shrink-0" />
            <span class="truncate">{{ currentCampusLabel }}</span>
          </button>

          <!-- Theme toggle: on phones too, since the OS setting no longer decides. -->
          

          <!-- Search Icon -->
          <NuxtLink to="/dashboard/search" class="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gray-50 flex items-center justify-center border border-gray-50 hover:bg-gray-100 transition-all active:scale-95">
            <Search class="w-4 h-4 sm:w-4.5 sm:h-4.5 text-gray-700" />
          </NuxtLink>

          <!-- Cart Icon -->
          <NuxtLink to="/cart" class="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gray-50 flex items-center justify-center border border-gray-50 hover:bg-gray-100 transition-all active:scale-95">
            <ShoppingBag class="w-4 h-4 sm:w-4.5 sm:h-4.5 text-gray-700"></ShoppingBag>
            <div v-if="totalCartItems > 0" class="absolute top-0 right-0 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-parentPrimary border border-white rounded-full flex items-center justify-center shadow-sm">
              <span class="text-[7px] sm:text-[8px] font-bold text-white">{{ totalCartItems > 9 ? '9+' : totalCartItems }}</span>
            </div>
          </NuxtLink>

          <!-- Notifications Icon -->
          <NuxtLink to="/notifications" class="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gray-50 flex items-center justify-center border border-gray-50 hover:bg-gray-100 transition-all active:scale-95">
            <Bell class="w-4 h-4 sm:w-4.5 sm:h-4.5 text-gray-700"></Bell>
            <div v-if="unreadCount > 0" class="absolute top-0 right-0 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-parentPrimary border border-white rounded-full flex items-center justify-center shadow-sm">
              <span class="text-[7px] sm:text-[8px] font-bold text-white">{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
            </div>
          </NuxtLink>
        </div>
      </div>
    </header>

    <!-- Mobile Sidebar Drawer -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-300"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="isMobileSidebarOpen" class="lg:hidden fixed inset-0 z-[100] bg-[#171310]/50 backdrop-blur-sm" @click="isMobileSidebarOpen = false"></div>
      </Transition>
      <Transition
        enter-active-class="transition-transform duration-300 ease-out"
        enter-from-class="-translate-x-full"
        enter-to-class="translate-x-0"
        leave-active-class="transition-transform duration-200 ease-in"
        leave-from-class="translate-x-0"
        leave-to-class="-translate-x-full"
      >
        <div
          v-if="isMobileSidebarOpen"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          class="lg:hidden fixed inset-y-0 left-0 w-[86%] max-w-[360px] z-[101] bg-[#FAF8F5] shadow-2xl border-r border-[#E7E2DA] flex flex-col overflow-hidden"
        >
          <!-- Pinned Brand Header -->
          <div class="px-4 py-3 bg-white border-b border-[#EFECE6] flex items-center justify-between shrink-0">
            <NuxtLink to="/" @click="isMobileSidebarOpen = false" class="flex items-center gap-2 min-w-0">
              <img src="@/assets/img/logo-light.png" alt="Erranders" class="h-8 w-auto" />
              <span class="px-2 py-0.5 rounded-full bg-[#FFF4EE] text-[#FF5C1A] border border-[#FFD8C4] text-[9.5px] font-extrabold uppercase tracking-wider">
                Student
              </span>
            </NuxtLink>
            <button
              type="button"
              aria-label="Close navigation menu"
              @click="isMobileSidebarOpen = false"
              class="w-9 h-9 rounded-full bg-[#FAF8F5] border border-[#E7E2DA] hover:bg-gray-100 text-[#171310] flex items-center justify-center transition-colors shrink-0"
            >
              <X class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <!-- Single Unified Scrollable Body (never crushes middle items!) -->
          <div class="flex-1 overflow-y-auto overscroll-contain hide-scrollbar px-3.5 py-3.5 space-y-4">
            <!-- Compact Identity + Campus + Mode Card -->
            <div class="rounded-2xl bg-white border border-[#E7E2DA] p-3.5 shadow-[0_1px_3px_rgba(23,19,16,0.04)] space-y-3">
              <div class="flex items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-10 h-10 rounded-xl bg-[#171310] text-white flex items-center justify-center font-bold text-sm uppercase shrink-0">
                    {{ userInitials }}
                  </div>
                  <div class="min-w-0">
                    <p class="text-[13.5px] font-extrabold text-[#171310] truncate leading-tight">{{ userDisplayName }}</p>
                    <p class="text-[10px] font-bold text-emerald-700 flex items-center gap-1 mt-0.5">
                      <span class="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true"></span>
                      Verified student
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  @click="openPicker(); isMobileSidebarOpen = false"
                  class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFF4EE] border border-[#FFD8C4] text-[11px] font-bold text-[#C2410C] hover:bg-[#FFE8DA] transition-colors shrink-0 max-w-[120px]"
                >
                  <MapPin class="w-3 h-3 text-[#FF5C1A] shrink-0" aria-hidden="true" />
                  <span class="truncate">{{ currentCampusLabel }}</span>
                </button>
              </div>

              <!-- Segmented Mode Switcher -->
              <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#FAF8F5] border border-[#E7E2DA]">
                <button
                  type="button"
                  @click="setMode('errands')"
                  class="py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wide transition-all flex items-center justify-center gap-1.5"
                  :class="mode === 'errands' ? 'bg-[#171310] text-white shadow-xs' : 'text-[#6B655D] hover:text-[#171310]'"
                >
                  <Package class="w-3.5 h-3.5" :class="mode === 'errands' ? 'text-[#FF5C1A]' : ''" aria-hidden="true" />
                  Errands
                </button>
                <button
                  type="button"
                  @click="setMode('services')"
                  class="py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wide transition-all flex items-center justify-center gap-1.5"
                  :class="mode === 'services' ? 'bg-[#171310] text-white shadow-xs' : 'text-[#6B655D] hover:text-[#171310]'"
                >
                  <Scissors class="w-3.5 h-3.5" :class="mode === 'services' ? 'text-[#FF5C1A]' : ''" aria-hidden="true" />
                  Services
                </button>
              </div>
            </div>

            <!-- Primary Nav: Clean 2-column grid so EVERY item fits & is visible cleanly -->
            <div>
              <p class="px-1 mb-2 text-[10.5px] font-extrabold uppercase tracking-wider text-[#7C756D]">
                {{ mode === 'errands' ? 'Errands & Food' : 'Campus Services' }}
              </p>
              <nav aria-label="Primary sections" class="grid grid-cols-2 gap-2">
                <NuxtLink
                  v-for="item in activeNavItems"
                  :key="item.path"
                  :to="item.path"
                  @click="isMobileSidebarOpen = false"
                  class="flex items-center gap-2.5 p-2.5 rounded-xl border transition-all min-h-[48px] relative"
                  :class="isActive(item.path)
                    ? 'bg-[#FFF4EE] border-[#FF5C1A] text-[#171310] shadow-[0_2px_8px_-3px_rgba(255,92,26,0.28)]'
                    : 'bg-white border-[#E7E2DA] text-[#57534E] hover:border-[#FF5C1A]/40 hover:text-[#171310]'"
                >
                  <span
                    class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors"
                    :class="isActive(item.path) ? 'bg-[#FF5C1A] text-white' : 'bg-[#FAF8F5] text-[#6B655D]'"
                  >
                    <component :is="item.icon" class="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span class="text-[12.5px] font-bold leading-tight truncate">{{ item.label }}</span>
                </NuxtLink>
              </nav>
            </div>

            <!-- Account & Extras -->
            <div>
              <p class="px-1 mb-2 text-[10.5px] font-extrabold uppercase tracking-wider text-[#7C756D]">
                Account &amp; Extras
              </p>
              <nav aria-label="Account sections" class="rounded-2xl bg-white border border-[#E7E2DA] divide-y divide-[#F3EFE8] overflow-hidden">
                <NuxtLink
                  v-for="item in sharedNavItems"
                  :key="item.path"
                  :to="item.path"
                  @click="isMobileSidebarOpen = false"
                  class="flex items-center gap-3 px-3.5 py-2.5 text-[13px] font-bold transition-colors relative"
                  :class="isActive(item.path)
                    ? 'bg-[#FFF8F4] text-[#171310]'
                    : 'text-[#57534E] hover:bg-[#FAF8F5] hover:text-[#171310]'"
                >
                  <span
                    class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    :class="isActive(item.path) ? 'bg-[#FF5C1A] text-white' : 'bg-[#FAF8F5] text-[#6B655D]'"
                  >
                    <component :is="item.icon" class="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span class="flex-1 truncate">{{ item.label }}</span>
                  <span v-if="isActive(item.path)" class="w-2 h-2 rounded-full bg-[#FF5C1A] shrink-0" aria-hidden="true"></span>
                  <ChevronRight v-else class="w-4 h-4 text-gray-300 shrink-0" aria-hidden="true" />
                </NuxtLink>
              </nav>
            </div>
          </div>

          <!-- Slim Pinned Sign Out Bar -->
          <div class="px-3.5 py-3 pb-[calc(12px+env(safe-area-inset-bottom))] bg-white border-t border-[#EFECE6] shrink-0">
            <button
              type="button"
              @click="handleLogoutClick(); isMobileSidebarOpen = false"
              class="w-full py-2.5 border border-rose-200 text-rose-600 bg-rose-50/60 hover:bg-rose-50 rounded-xl text-[13px] font-bold transition-colors flex items-center justify-center gap-2"
            >
              <LogOut class="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Main Content -->
    <main
      class="dash flex-1 w-full lg:w-auto transition-[margin] duration-200 py-2.5 px-3 sm:p-4 lg:p-10 pb-28 lg:pb-32 overflow-x-hidden"
      :class="isSidebarCollapsed ? 'lg:ml-[108px]' : 'lg:ml-[276px]'"
    >

      <!-- Desktop manifest header -->
      <div v-if="!route.path.startsWith('/vendors') && !isOrderTracker" class="hidden lg:block mb-8 animate-fade-in">
        <div class="app-bar flex items-center justify-between bg-white rounded-2xl px-5 py-4 border border-[#E7E2DA]">
          <div class="flex items-center gap-5">
            <button v-if="!isDashboard" @click="router.back()" class="w-10 h-10 rounded-lg bg-[#FAF8F5] flex items-center justify-center border border-[#E7E2DA] hover:bg-[#171310] hover:text-white hover:border-[#171310] transition-all group">
              <ArrowLeft class="w-4 h-4 group-hover:-translate-x-0.5 transition-transform"></ArrowLeft>
            </button>
            <!-- The page carries its own greeting; this bar only holds the controls. -->
            <div v-if="isDashboard" class="flex items-center gap-2">
              <ShieldCheck class="w-4 h-4 text-[#FF5C1A]" />
              <span class="text-[13px] font-bold text-[#6B655D]">{{ user?.isPro ? 'Campus Prime member' : 'Campus member' }}</span>
            </div>
            <div v-else>
              <h1 class="ff-display text-[26px] font-bold text-[#171310] tracking-tight leading-none">{{ pageTitle }}</h1>
              <p class="text-[15px] font-medium text-[#6B655D] mt-1.5">{{ pageDescription }}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <!-- Campus Pill Button -->
            <button
              type="button"
              @click="openPicker"
              class="flex items-center gap-2 bg-[#FAF8F5] hover:bg-white text-[#171310] border border-[#E7E2DA] hover:border-[#FF5C1A]/50 px-3.5 py-2.5 rounded-lg text-[12px] font-bold transition-all shadow-sm group"
            >
              <MapPin class="w-4 h-4 text-[#FF5C1A] shrink-0" />
              <span class="max-w-[150px] truncate">{{ currentCampusLabel }}</span>
              <ChevronDown class="w-3.5 h-3.5 text-[#9C968E] group-hover:text-[#171310] shrink-0" />
            </button>

            <NuxtLink to="/cart" class="relative w-11 h-11 bg-[#FAF8F5] rounded-lg flex items-center justify-center text-[#9C968E] hover:bg-[#171310] hover:text-white transition-all border border-[#E7E2DA]">
              <ShoppingBag class="w-[18px] h-[18px]"></ShoppingBag>
              <div v-if="totalCartItems > 0" class="absolute top-2.5 right-2.5 w-2 h-2 bg-[#FF5C1A] border border-white rounded-full"></div>
            </NuxtLink>

            <NuxtLink to="/notifications" class="relative w-11 h-11 bg-[#FAF8F5] rounded-lg flex items-center justify-center text-[#9C968E] hover:bg-[#171310] hover:text-white transition-all border border-[#E7E2DA]">
              <Bell class="w-[18px] h-[18px]"></Bell>
              <div v-if="unreadCount > 0" class="absolute top-2.5 right-2.5 w-2 h-2 bg-[#FF5C1A] border border-white rounded-full"></div>
            </NuxtLink>

            

            <div class="w-px h-8 border-l border-dashed border-[#E7E2DA]"></div>

            <button @click="handleLogoutClick" class="flex items-center gap-2 text-[#171310] bg-white hover:bg-rose-50 hover:text-rose-500 border border-[#E7E2DA] hover:border-rose-200 px-4 py-2.5 rounded-lg text-[13px] font-bold transition-all">
              <LogOut class="w-4 h-4"></LogOut>
              Sign out
            </button>
          </div>
        </div>
      </div>

      <!-- Seasonal campaign ribbon (Christmas / Black Friday / referrals) -->
      <CoreSeasonalCampaignBanner v-if="!isOrderTracker" class="mb-3" />

      <!-- Live Workspace -->
      <div class="rounded-3xl min-h-[calc(100vh-12rem)] relative">
        <slot></slot>
      </div>
      
      <!-- Footer -->
      <!-- <footer class="mt-10 pt-6 border-t border-[#E7E2DA] flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in">
        <p class="text-sm font-bold text-[#9C968E]">© {{ new Date().getFullYear() }} Errandr</p>
        <div class="flex items-center gap-4">
          <NuxtLink to="/terms" class="text-sm font-bold text-[#9C968E] hover:text-[#171310] transition-colors">Terms</NuxtLink>
          <NuxtLink to="/privacy" class="text-sm font-bold text-[#9C968E] hover:text-[#171310] transition-colors">Privacy</NuxtLink>
          <NuxtLink to="/refund" class="text-sm font-bold text-[#9C968E] hover:text-[#171310] transition-colors">Refunds</NuxtLink>
          <NuxtLink to="/contact" class="text-sm font-bold text-[#9C968E] hover:text-[#171310] transition-colors">Contact</NuxtLink>
        </div>
      </footer> -->
    </main>

    <!-- Logout Modal -->
    <CoreLogoutModal :isOpen="logoutModalOpen" @close="logoutModalOpen = false" />

    <!-- Global Modals -->
    <PendingOrderModal
      :isOpen="pendingOrderModalOpen"
      :order="pendingOrder"
      @close="pendingOrderModalOpen = false"
    />

    <ReviewOrderModal
      :isOpen="reviewOrderModalOpen"
      :order="reviewOrder"
      @close="handleOrderReviewClosed"
      @reviewed="handleOrderReviewed"
    />
    <!-- Mobile tab bar: the five things a student does on a phone, within thumb reach. -->
    <nav class="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#EDE9E3] bg-white/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]" aria-label="Primary">
      <ul class="grid grid-cols-5">
        <li v-for="tab in ['/dashboard', '/dashboard/search', '/dashboard/orders', '/dashboard/wallet', '/dashboard/profile']" :key="tab">
          <NuxtLink
            :to="tab"
            class="flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold transition-colors"
            :class="isActive(tab) ? 'text-[#f26a2e]' : 'text-[#9C968E]'"
            :aria-current="isActive(tab) ? 'page' : undefined"
          >
            <component :is="tabIcon(tab)" class="w-5 h-5" aria-hidden="true" />
            <span>{{ tabLabel(tab) }}</span>
          </NuxtLink>
        </li>
      </ul>
    </nav>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { GATEWAY_ENDPOINT_WITH_AUTH } from '@/api_factory/axios.config'
import { useUser } from '@/composables/modules/auth/user'
import { useRouter, useRoute } from 'vue-router'
import ExamPromoBanner from '@/components/core/ExamPromoBanner.vue'
import {
  Home,
  Search,
  ShoppingBag,
  Heart,
  User,
  LogOut,
  Menu,
  X,
  Bell,
  Moon,
  Sun,
  ArrowLeft,
  Target,
  Wallet,
  Users,
  Calendar,
  MessageSquare,
  ClipboardList,
  Settings,
  Package,
  Scissors,
  Sparkles,
  Repeat,
  ChefHat,
  ShieldCheck,
  MapPin,
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-vue-next'
import { useRealtimeNotifications } from '@/composables/core/useRealtimeNotifications'
import { useNotifications } from '@/composables/modules/notifications/useNotifications'
import { useAuth } from '@/composables/modules/auth'
import { useCart } from '@/composables/modules/cart'
import { useStudentOrders } from '@/composables/modules/orders'
import { useInstitution } from '@/composables/useInstitution'
import PendingOrderModal from '@/components/core/PendingOrderModal.vue'
import ReviewOrderModal from '@/components/core/ReviewOrderModal.vue'

const { unreadCount } = useNotifications()
useRealtimeNotifications() // Initialize listener

const { institution, openPicker } = useInstitution()
const currentCampusLabel = computed(() => {
  return institution.value?.shortName || institution.value?.name || 'Select Campus'
})

const route = useRoute()
const router = useRouter()
const { user } = useUser()
const { logOut } = useAuth()
const cartStore = useCart()
const { orders: studentOrders, fetchOrders: fetchStudentOrders } = useStudentOrders()

const totalCartItems = computed(() => {
  return cartStore.allPacks.value.reduce((total, pack) => total + pack.items.length, 0);
})

const isMobileSidebarOpen = ref(false)
const isSidebarCollapsed = ref(false)
const toggleSidebarCollapsed = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem('errandr_student_sidebar_collapsed', String(isSidebarCollapsed.value))
    }
  } catch {}
}
const logoutModalOpen = ref(false)
const pendingOrderModalOpen = ref(false)
const pendingOrder = ref<any>(null)
const reviewOrderModalOpen = ref(false)
const reviewOrder = ref<any>(null)

// Mode toggle: 'errands' or 'services'
const mode = ref<'errands' | 'services'>('errands')

const setMode = (newMode: 'errands' | 'services') => {
  mode.value = newMode
}

// `code` is a short manifest-style tag rendered on the right of each nav
// row (visual only, mirrors the courier/dispatch waybill language used
// elsewhere in the app) — it does not affect routing or active-state logic.
const errandsNavItems = [
  { path: '/dashboard', label: 'Home', icon: Home, code: 'HM' },
  { path: '/dashboard/search', label: 'Search', icon: Search, code: 'SR' },
  { path: '/dashboard/orders', label: 'Orders', icon: ShoppingBag, code: 'OR' },
  // Meal Desk, Meal Autopilot and Meal Planner were three entries for one job. Meals is the
  // entry point; Autopilot is reachable from inside it.
  { path: '/dashboard/meal-desk', label: 'Meals', icon: ChefHat, code: 'ML' },
  { path: '/dashboard/group-orders', label: 'Group Orders', icon: Users, code: 'GO' },
  { path: '/dashboard/quests', label: 'Campus Quests', icon: Target, code: 'CQ' },
]

const servicesNavItems = [
  { path: '/dashboard/activity', label: 'Activity', icon: Calendar, code: 'AC' },
  { path: '/dashboard/chat', label: 'Messages', icon: MessageSquare, code: 'MS' },
  { path: '/dashboard/favorites', label: 'Favorites', icon: Heart, code: 'FV' },
  { path: '/dashboard/forms', label: 'Forms', icon: ClipboardList, code: 'FR' },
]

const onTeam = ref(false);

// The My jobs entry only appears for someone a shop has actually added, so it is fetched once here
// rather than offered to everyone and empty.
const checkTeam = async () => {
  try {
    const res: any = await GATEWAY_ENDPOINT_WITH_AUTH.get('/team/me');
    onTeam.value = (res?.data?.memberships || []).length > 0;
  } catch {
    onTeam.value = false;
  }
};

const sharedNavItems = computed(() => [
  { path: '/dashboard/prime', label: 'Campus Prime', icon: Sparkles, code: 'CP' },
  ...(onTeam.value ? [{ path: '/dashboard/my-jobs', label: 'My jobs', icon: Users, code: 'MJ' }] : []),
  { path: '/dashboard/profile', label: 'Profile', icon: User, code: 'PR' },
  { path: '/dashboard/wallet', label: 'Wallet', icon: Wallet, code: 'WL' },
  { path: '/dashboard/settings', label: 'Settings', icon: Settings, code: 'ST' },
]);

const activeNavItems = computed(() => {
  return mode.value === 'errands' ? errandsNavItems : servicesNavItems
})

const isDashboard = computed(() => route.path === '/dashboard' || route.path === '/')

const pageTitles: Record<string, { title: string; description: string }> = {
  '/': { title: 'Dashboard', description: 'Welcome back to Errandr' },
  '/dashboard': { title: 'Dashboard', description: 'Welcome back to Errandr' },
  '/dashboard/search': { title: 'Search', description: 'Find anything on campus' },
  '/dashboard/orders': { title: 'My Errands', description: 'Track your active and past orders' },
  '/dashboard/meal-desk': { title: 'Meal Desk', description: 'Plan and budget your weekly meals' },
  '/dashboard/recurring-orders': { title: 'Meal Autopilot', description: 'Set it, forget it — your meals, on schedule' },
  '/dashboard/group-orders': { title: 'Group Orders', description: 'Manage your multiplayer carts and order history' },
  '/dashboard/quests': { title: 'Campus Quests', description: 'Missions & rewards program' },
   '/dashboard/leaderboard': { title: 'Leaderboard', description: 'Top orderers & hustlers this month' },
  '/dashboard/wallet/transactions': { title: 'Transactions', description: 'Every movement in your wallet' },
  '/dashboard/prime': { title: 'Campus Prime', description: 'Exclusive student perks & membership' },
  '/dashboard/how-it-works': { title: 'How It Works', description: 'Everything you need to know about Errandr' },
  '/dashboard/favorites': { title: 'My Favorites', description: 'Your most loved items and venues' },
  '/dashboard/profile': { title: 'My Profile', description: 'Manage your Errandr account' },
  '/dashboard/profile/addresses': { title: 'Delivery Addresses', description: 'Manage your saved delivery locations' },
  '/dashboard/profile/payments': { title: 'Payment Methods', description: 'Manage your saved cards and billing' },
  '/dashboard/profile/security': { title: 'Security', description: 'Password and account security' },
  '/dashboard/activity': { title: 'My Activity', description: 'Manage your appointments and bookings' },
  '/dashboard/chat': { title: 'Messages', description: 'Your conversations with venues' },
  '/dashboard/forms': { title: 'Forms', description: 'Consultation forms and waivers' },
  '/dashboard/settings': { title: 'Settings', description: 'App preferences and security' },
  '/dashboard/wallet': { title: 'My Wallet', description: 'Manage payment methods and gift cards' },
}

const pageTitle = computed(() => {
  if (route.path.startsWith('/dashboard/orders/')) return 'Order Tracker'
  return pageTitles[route.path]?.title || 'Store'
})
const pageDescription = computed(() => {
  if (route.path.startsWith('/dashboard/orders/')) return 'Live tracking & updates'
  return pageTitles[route.path]?.description || 'Errandr Companion'
})

const userDisplayName = computed(() => {
  if (!user.value) return 'Student'
  return `${user.value.firstName || ''} ${user.value.lastName || ''}`.trim() || user.value.email || 'Student'
})

const userInitials = computed(() => {
  if (!user.value) return 'S'
  const first = user.value.firstName || ''
  const last = user.value.lastName || ''
  return (first[0] || last[0] || user.value.email?.[0] || 'S').toUpperCase()
})

const handleLogoutClick = () => {
  logoutModalOpen.value = true
}


onMounted(() => {
  try {
    if (typeof window !== 'undefined') {
      isSidebarCollapsed.value = localStorage.getItem('errandr_student_sidebar_collapsed') === 'true'
    }
  } catch {}
  checkTeam();
});

// The order tracker carries its own status hero; the layout bar would repeat it.
const isOrderTracker = computed(() => /^\/dashboard\/orders\/[^/]+$/.test(route.path));

const isActive = (path: string) => {
  if (path === '/dashboard') return route.path === '/dashboard' || route.path === '/';
  return route.path.startsWith(path);
}

// Mobile tab bar destinations. Kept beside isActive so the rail, sidebar and tabs agree.
const TAB_META: Record<string, { label: string; icon: any }> = {
  '/dashboard': { label: 'Home', icon: Home },
  '/dashboard/search': { label: 'Search', icon: Search },
  '/dashboard/orders': { label: 'Orders', icon: ShoppingBag },
  '/dashboard/wallet': { label: 'Wallet', icon: Wallet },
  '/dashboard/profile': { label: 'Profile', icon: User },
};
const tabLabel = (path: string) => TAB_META[path]?.label || '';
const tabIcon = (path: string) => TAB_META[path]?.icon || Home;

const confirmLogout = async () => {
  await logOut()
  logoutModalOpen.value = false
  window.location.href = '/'
}

watch(() => route.path, () => {
  isMobileSidebarOpen.value = false
})

// Add redirection logic
watch(mode, (newMode) => {
  // When switching modes, if on a mode-specific page, redirect to the root of that mode
  if (newMode === 'errands' && route.path.startsWith('/dashboard/activity')) {
    router.push('/dashboard')
  } else if (newMode === 'services' && (route.path === '/dashboard' || route.path.startsWith('/dashboard/orders'))) {
    router.push('/dashboard/activity')
  }
})

const handleOrderReviewed = (orderId?: string) => {
  reviewOrderModalOpen.value = false
  if (orderId && typeof window !== 'undefined') {
    try {
      const rated = JSON.parse(localStorage.getItem('errandr_rated_orders') || '[]')
      if (!rated.includes(orderId)) {
        rated.push(orderId)
        localStorage.setItem('errandr_rated_orders', JSON.stringify(rated))
      }
    } catch (_) {}
  }
  if (reviewOrder.value) {
    reviewOrder.value.hasRatedVendor = true
    reviewOrder.value.hasRatedErrander = true
    reviewOrder.value = null
  }
}

const handleOrderReviewClosed = () => {
  reviewOrderModalOpen.value = false
  if (reviewOrder.value?._id && typeof window !== 'undefined') {
    try {
      const dismissed = JSON.parse(localStorage.getItem('errandr_dismissed_rating_orders') || '[]')
      if (!dismissed.includes(reviewOrder.value._id)) {
        dismissed.push(reviewOrder.value._id)
        localStorage.setItem('errandr_dismissed_rating_orders', JSON.stringify(dismissed))
      }
    } catch (_) {}
  }
  reviewOrder.value = null
}

const checkOrders = () => {
  // 1. Check for Pending Orders (Abandoned Cart)
  const pending = studentOrders.value.find((o: any) => 
    o.type !== 'custom_errand' && 
    (o.status === 'pending' || o.status === 'awaiting_payment' || o.status === 'PENDING' || o.status === 'AWAITING_PAYMENT')
  )
  if (pending && route.path !== `/dashboard/orders/${pending._id}` && route.path !== '/cart' && !pendingOrderModalOpen.value) {
    pendingOrder.value = pending
    pendingOrderModalOpen.value = true
  }
  
  // 2. Check for Recently Delivered Orders (Unrated)
  const getIgnoredOrderIds = (): string[] => {
    if (typeof window === 'undefined') return []
    try {
      const rated = JSON.parse(localStorage.getItem('errandr_rated_orders') || '[]')
      const dismissed = JSON.parse(localStorage.getItem('errandr_dismissed_rating_orders') || '[]')
      return [...(Array.isArray(rated) ? rated : []), ...(Array.isArray(dismissed) ? dismissed : [])]
    } catch (_) {
      return []
    }
  }

  const ignoredIds = getIgnoredOrderIds()

  const delivered = studentOrders.value.find((o: any) => {
    if (o.type === 'custom_errand') return false
    if (!o._id || ignoredIds.includes(o._id)) return false
    
    // Only genuinely completed/delivered orders (picked_up is still in transit!)
    const isDelivered = o.status === 'delivered' || o.status === 'DELIVERED' || o.status === 'COMPLETED'
    if (!isDelivered) return false

    // If vendor has already been rated, do not prompt again
    if (o.hasRatedVendor || o.hasRatedErrander || o.vendorRating || o.rating || o.erranderRating) return false

    // Freshness check: only prompt for orders delivered within the last 3 days
    const orderTime = new Date(o.updatedAt || o.createdAt || 0).getTime()
    const threeDaysAgo = Date.now() - (3 * 24 * 60 * 60 * 1000)
    if (orderTime && orderTime < threeDaysAgo) return false

    return true
  })
  if (delivered && !pendingOrderModalOpen.value && route.path !== `/dashboard/orders/${delivered._id}` && !reviewOrderModalOpen.value) {
    reviewOrder.value = delivered
    reviewOrderModalOpen.value = true
  }
}

onMounted(async () => {
  await fetchStudentOrders()
  checkOrders()
})

watch(() => studentOrders.value, () => {
  checkOrders()
}, { deep: true })
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700;800&family=JetBrains+Mono:wght@500;600;700&display=swap');

.ff-display {
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
}
.ff-mono {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
}

.overlay-enter-active,
.overlay-leave-active {
  transition: opacity 0.25s ease;
}
.overlay-enter-from,
.overlay-leave-to {
  opacity: 0;
}

.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.animate-fade-in-left {
  animation: fadeInLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes fadeInLeft {
  from { opacity: 0; transform: translateX(-8px); }
  to { opacity: 1; transform: translateX(0); }
}

/* Nav list transitions */
.nav-list-enter-active,
.nav-list-leave-active {
  transition: all 0.3s ease;
}
.nav-list-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}
.nav-list-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
.nav-list-leave-active {
  position: absolute;
  width: 100%;
}

/* ── Collapsed Desktop rail ──
   Only applies when user explicitly toggles compact rail mode (.side-rail). By default labels remain visible. */
@media (min-width: 1024px) {
  .side-rail .rail-hide {
    display: none !important;
  }

  .side-rail nav a,
  .side-rail .mt-auto a {
    justify-content: center;
    padding-left: 0;
    padding-right: 0;
    gap: 0;
  }

  .side-rail nav a span,
  .side-rail .mt-auto a span {
    display: none;
  }
}

/* ── Dark mode ──
   The shell follows the same switch as the page. Defaults to light; nothing inherits the OS setting. */
html.dark body {
  background: #12100e;
}

html.dark .app-shell {
  background: #12100e;
  color: #f6f2ec;
}

html.dark .app-bar,
html.dark .app-aside {
  background: #1b1713 !important;
  border-color: #2c2721 !important;
  color: #f6f2ec;
}

html.dark .app-bar .text-\[\#171310\],
html.dark .app-bar h1,
html.dark .app-bar h2 {
  color: #f6f2ec !important;
}

html.dark .side-rail a {
  color: #b3aca3;
}

html.dark .side-rail a:hover,
html.dark .side-rail a[aria-current='page'] {
  color: #f6f2ec;
}

html.dark .side-rail a.\!bg-white,
html.dark .side-rail a.bg-white {
  background: #1b1713 !important;
}

/* ── Logo in dark mode ──
   The only logo asset is dark ink, which vanishes on a dark rail and header. Until a white file
   exists, it is drawn as a white mark. */
html.dark .logo-dark-fallback,
html.dark img[src*='logo-light'] {
  filter: brightness(0) invert(1);
}

/* Theme switch: both glyphs present, CSS shows one. No reactive value in the render path. */
.theme-switch {
  position: relative;
  display: inline-grid;
  place-items: center;
  border-radius: 11px;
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


/* ===== Dotted dashboard surfaces across every student dashboard page ===== */
.app-shell {
  background-color: #fdf6ef !important;
  background-image: radial-gradient(rgba(105, 72, 38, .13) 1px, transparent 1px) !important;
  background-size: 22px 22px !important;
}
.app-shell .home,
.app-shell .dash,
.app-shell .leaderboard-page,
.app-shell .meal-page,
.app-shell .order-page,
.app-shell .recurring-page {
  background: transparent !important;
  box-shadow: none !important;
  clip-path: none !important;
}
html.dark .app-shell {
  background-color: #12100e !important;
  background-image: radial-gradient(rgba(255, 255, 255, .085) 1px, transparent 1px) !important;
}
</style>
