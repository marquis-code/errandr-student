<template>
  <div class="landing" :class="{ 'is-christmas': isChristmasSeason }">
    <!-- Sticky header: four links, one action. Nothing else. -->
    <!-- Original landing navigation. -->
    <LandingNavbar />

    <!-- Campus switch at the very top: the landing page is the first place a visitor
         should understand which campus they are browsing. -->
    <section class="campus-ribbon">
      <div class="campus-ribbon-inner">
        <div class="campus-ribbon-left">
          <span class="campus-ribbon-icon"><MapPin class="h-4 w-4" /></span>
          <div>
            <p class="campus-ribbon-kicker">Delivering to</p>
            <button type="button" class="campus-ribbon-button" @click="openPicker">
              <span>{{ institution?.shortName || 'Choose your campus' }}</span>
              <ChevronDown class="h-3.5 w-3.5" />
            </button>
          </div>
          <span v-if="institution" class="campus-ribbon-name">{{ institution.name }}</span>
        </div>
        <div class="campus-ribbon-right">
          <span class="campus-ribbon-pill">Switch campus</span>
          <button type="button" class="campus-ribbon-switch" @click="openPicker">Change <ArrowRight class="h-3.5 w-3.5" /></button>
        </div>
      </div>
    </section>

    <main>
      <CoreGamifiedHome
        v-model:query="q"
        :suggestions="suggestions"
        :searching="searchingVendors"
        :show-suggestions="showSearchDropdown"
        :messages="heroMessages"
        :active-index="phrase"
        @search-focus="searchOpen = true"
        @search-input="onSearchInput"
        @search-close="searchOpen = false"
        @search-submit="go"
        @group-order="showStartGroupModal = true"
      />

      <!-- December landing hero: the same story as /christmas, reduced to one clear action. -->
      <section v-if="false" class="xmas-landing">
        <div class="xmas-landing-pattern" aria-hidden="true" />

        <div class="xmas-landing-inner">
          <NuxtLink
            v-if="showBlackFriday"
            to="/black-friday"
            class="bf-hero-banner"
            aria-label="Black Friday coupons — see the coupons"
          >
            <span class="bf-hero-banner-tag">
              <span class="bf-hero-banner-dot" aria-hidden="true" />
              Black Friday
            </span>
            <span class="bf-ticker" aria-hidden="true">
              <span class="bf-ticker-track">
                <span v-for="(item, index) in bfTickerLoop" :key="index" class="bf-ticker-item">
                  {{ item }}
                  <span class="bf-ticker-sep">·</span>
                </span>
              </span>
            </span>
            <span v-if="bfCountdown" class="bf-hero-countdown">
              <span class="bf-countdown-label">{{ bfCountdown.label }}</span>
              <span class="bf-countdown-clock">
                <b>{{ bfCountdown.parts[0] }}</b><i>d</i>
                <b>{{ bfCountdown.parts[1] }}</b><i>h</i>
                <b>{{ bfCountdown.parts[2] }}</b><i>m</i>
                <b>{{ bfCountdown.parts[3] }}</b><i>s</i>
              </span>
            </span>
            <span class="bf-hero-banner-cta">
              See the coupons
              <ArrowRight class="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </NuxtLink>

          <div class="xmas-landing-copy">
            <!-- Christmas Edition marker hidden while Black Friday owns the hero.
            <NuxtLink to="/christmas" class="xmas-edition">
              <span class="xmas-edition-icon" aria-hidden="true">🎅</span>
              <span>Christmas Edition</span>
              <span class="xmas-edition-sep" aria-hidden="true">·</span>
              <span>25 December</span>
              <ArrowRight class="w-3 h-3" aria-hidden="true" />
            </NuxtLink>
            -->

            <p :key="'xmas-eyebrow-' + phrase" class="xmas-landing-eyebrow swap">
              {{ phraseText.eyebrow }}
            </p>

            <h1 :key="'xmas-headline-' + phrase" class="xmas-landing-headline swap">
              {{ phraseText.headlineHighlight }}
            </h1>

            <p class="xmas-landing-sub">
              Food runs, last-minute gifts and the errands nobody has time for — delivered
              across campus, so you can enjoy the season.
            </p>

            <div class="xmas-landing-actions">
              <NuxtLink to="/vendors" class="xmas-btn-gold">
                Order Christmas food
                <ArrowRight class="w-4 h-4" aria-hidden="true" />
              </NuxtLink>
              <NuxtLink to="/errands/custom" class="xmas-btn-ghost">Send an errand</NuxtLink>
            </div>

            <form ref="xmasSearchRef" class="xmas-search" @submit.prevent="go">
              <Search class="xmas-search-icon" aria-hidden="true" />
              <input
                v-model="q"
                type="search"
                autocomplete="off"
                placeholder="Search for a vendor..."
                aria-label="Search for a vendor"
                @focus="searchOpen = true"
                @input="onSearchInput"
                @keydown.esc="searchOpen = false"
              />
              <button type="submit">Search</button>

              <!-- Seamless live vendor search results dropdown -->
              <div v-if="showSearchDropdown" class="sug xmas-sug" role="listbox" aria-label="Matching vendors">
                <template v-if="suggestions.length">
                  <NuxtLink
                    v-for="vendor in suggestions"
                    :key="vendor._id"
                    :to="`/vendors/${vendor._id}`"
                    class="sug-item"
                    role="option"
                    @click="searchOpen = false"
                  >
                    <span class="sug-logo">
                      <img v-if="vendor.logo" :src="vendor.logo" alt="" loading="lazy" />
                      <span v-else class="sug-logo-fallback">{{ (cleanName(vendor.storeName) || 'V')[0] }}</span>
                    </span>
                    <span class="sug-text">
                      <span class="sug-name">{{ cleanName(vendor.storeName) }}</span>
                      <span class="sug-meta">
                        {{ vendor.category || 'Store' }} · {{ vendor.preparationTime || 20 }} min
                        <span class="sug-dot" :class="vendor.isOpen === false ? 'is-closed' : 'is-open'">
                          · {{ vendor.isOpen === false ? 'Closed' : 'Open' }}
                        </span>
                      </span>
                    </span>
                    <ArrowRight class="w-4 h-4 shrink-0 text-gray-400" aria-hidden="true" />
                  </NuxtLink>
                </template>

                <div v-else-if="searchingVendors" class="sug-state">
                  Searching vendors...
                </div>

                <div v-else class="sug-state">
                  No vendor matched "{{ q.trim() }}"
                </div>

                <NuxtLink
                  :to="{ path: '/vendors', query: { q: q.trim() } }"
                  class="sug-all"
                  @click="searchOpen = false"
                >
                  See all vendors for "{{ q.trim() }}"
                </NuxtLink>
              </div>
            </form>

            <!-- Compact 2-feature spotlight: introduces Group Order & Meal Autopilot without clutter -->
            <div class="xmas-quick" aria-label="Popular campus features">
              <button
                type="button"
                class="xmas-quick-card"
                @click="showStartGroupModal = true"
              >
                <span class="xmas-quick-icon" aria-hidden="true">
                  <Users class="w-4 h-4" />
                </span>
                <span class="xmas-quick-text">
                  <span class="xmas-quick-title">Group Order</span>
                  <span class="xmas-quick-sub">Split one delivery</span>
                </span>
                <ArrowRight class="xmas-quick-arrow" aria-hidden="true" />
              </button>

              <NuxtLink to="/dashboard/recurring-orders" class="xmas-quick-card">
                <span class="xmas-quick-icon is-autopilot" aria-hidden="true">
                  <Repeat class="w-4 h-4" />
                </span>
                <span class="xmas-quick-text">
                  <span class="xmas-quick-title">Meal Autopilot</span>
                  <span class="xmas-quick-sub">Auto-deliver daily</span>
                </span>
                <ArrowRight class="xmas-quick-arrow" aria-hidden="true" />
              </NuxtLink>
            </div>

            <div class="xmas-landing-meta">
              <span class="xmas-count">
                <b>{{ daysToChristmas }}</b>
                {{ daysToChristmas === 1 ? 'day' : 'days' }} to Christmas
              </span>
              <span>Holiday hours may vary · check vendor availability</span>
            </div>
          </div>

          <div class="xmas-landing-art" aria-hidden="true">
            <div class="xmas-art-glow" />
            <span class="xmas-art-spark spark-one">✦</span>
            <span class="xmas-art-spark spark-two">✧</span>
            <span class="xmas-art-spark spark-three">✦</span>
            <CoreChristmasGift />
          </div>
        </div>
      </section>

      <!-- Hero: one sentence, one field, one object that explains the product. -->
      <section
        v-else-if="false"
        class="hero"
        @mouseenter="pausedByPointer = true"
        @mouseleave="pausedByPointer = false"
        @focusin="pausedByFocus = true"
        @focusout="pausedByFocus = false"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <!-- December dressing: ribbon spirals and confetti around the hero, never over the copy. -->
        <div v-if="isChristmasSeason" class="xmas-decor" aria-hidden="true">
          <svg class="xmas-spiral spiral-a" viewBox="0 0 400 400" fill="none">
            <path d="M208 198c-4-26 26-44 48-28 26 19 18 58-12 70-42 17-84-15-80-60 5-58 74-88 122-55 62 42 52 136-14 170" />
          </svg>
          <svg class="xmas-spiral spiral-b" viewBox="0 0 400 400" fill="none">
            <path d="M200 200c10-22 42-20 50 2 10 27-18 48-42 38-32-13-32-58-4-76 39-25 92 2 96 48 5 57-62 98-112 70" />
          </svg>
          <svg class="xmas-spiral spiral-c" viewBox="0 0 400 400" fill="none">
            <path d="M204 202c-2-18 20-28 32-16 15 15 2 38-18 38-27 0-42-32-26-54 20-27 64-22 78 8" />
          </svg>

          <!-- Continuous celebration ribbons, not characters. -->
          <svg class="xmas-stream stream-a" viewBox="0 0 1200 260" preserveAspectRatio="none">
            <path d="M-20 150C160 30 330 240 520 120S880 20 1220 140" />
          </svg>
          <svg class="xmas-stream stream-b" viewBox="0 0 1200 260" preserveAspectRatio="none">
            <path d="M-20 110C180 240 360 40 560 150S920 250 1220 90" />
          </svg>
          <svg class="xmas-stream stream-c" viewBox="0 0 1200 260" preserveAspectRatio="none">
            <path d="M-20 210C220 80 380 260 620 150S940 30 1220 190" />
          </svg>

          <span
            v-for="(piece, i) in christmasConfetti"
            :key="`xmas-c-${i}`"
            class="xmas-confetti"
            :style="{
              left: piece.left + '%',
              top: piece.top + '%',
              width: piece.size + 'px',
              height: piece.size + 'px',
              background: piece.color,
              animationDelay: piece.delay + 's',
            }"
          />

        </div>

        <div class="hero-copy">
          <!-- Tabs. The line under the active one fills as the timer runs. -->
          <!-- Tabs hidden: the hero shows one message. Restore by uncommenting.
          <button
          v-for="(sl, i) in slides"
          :key="sl.key"
          :id="`tab-${sl.key}`"
          type="button"
          role="tab"
          class="tab"
          :class="{ on: i === index }"
          :aria-selected="i === index"
          :aria-controls="`panel-${sl.key}`"
          :tabindex="i === index ? 0 : -1"
          @click="select(i)"
          >
          {{ sl.tab }}
          <span
          v-if="i === index"
          :key="`line-${index}-${runId}`"
          class="tab-line"
          :class="{ running: running }"
          aria-hidden="true"
          />
          </button>
          -->

          <!-- Fixed height so the page does not jump between slides. -->
          <div
            class="panel"
          >
            <div :key="`c-${index}-${changeId}`" class="swap">
              <!-- Always-visible Christmas marker, so the seasonal build is obvious on arrival. -->
              <NuxtLink v-if="isChristmasSeason" to="/christmas" class="xmas-edition">
                <span class="xmas-edition-icon" aria-hidden="true">🎅</span>
                <span>Christmas Edition</span>
                <span class="xmas-edition-sep" aria-hidden="true">·</span>
                <span>25 December</span>
                <ArrowRight class="w-3 h-3" aria-hidden="true" />
              </NuxtLink>

              <!-- The eyebrow was part of every original message; it is back with them. -->
              <p :key="'e-' + phrase" class="eyebrow swap">
                <span class="eyebrow-dot" aria-hidden="true"></span>
                {{ phraseText.eyebrow }}
              </p>

              <h1 :key="phrase" class="headline swap">
                <span class="line">{{ phraseText.headlinePrefix }}</span>
                <span class="line highlight">{{ phraseText.headlineHighlight }}</span>
              </h1>

              <p :key="'s-' + phrase" class="sub swap">{{ phraseText.subtext }}</p>

              <!-- Search for a vendor directly with live dropdown results. -->
              <form ref="heroSearchRef" class="field" @submit.prevent="go">
                <input
                  v-model="q"
                  type="search"
                  autocomplete="off"
                  class="field-input"
                  placeholder="Search for a vendor..."
                  aria-label="Search for a vendor"
                  @focus="searchOpen = true"
                  @input="onSearchInput"
                  @keydown.esc="searchOpen = false"
                />
                <button type="submit" class="field-go">Search</button>

                <!-- Live vendor results as you type -->
                <div v-if="showSearchDropdown" class="sug" role="listbox" aria-label="Matching vendors">
                  <template v-if="suggestions.length">
                    <NuxtLink
                      v-for="vendor in suggestions"
                      :key="vendor._id"
                      :to="`/vendors/${vendor._id}`"
                      class="sug-item"
                      role="option"
                      @click="searchOpen = false"
                    >
                      <span class="sug-logo">
                        <img v-if="vendor.logo" :src="vendor.logo" alt="" loading="lazy" />
                        <span v-else class="sug-logo-fallback">{{ (cleanName(vendor.storeName) || 'V')[0] }}</span>
                      </span>
                      <span class="sug-text">
                        <span class="sug-name">{{ cleanName(vendor.storeName) }}</span>
                        <span class="sug-meta">
                          {{ vendor.category || 'Store' }} · {{ vendor.preparationTime || 20 }} min
                          <span class="sug-dot" :class="vendor.isOpen === false ? 'is-closed' : 'is-open'">
                            · {{ vendor.isOpen === false ? 'Closed' : 'Open' }}
                          </span>
                        </span>
                      </span>
                      <ArrowRight class="w-4 h-4 shrink-0 text-gray-400" aria-hidden="true" />
                    </NuxtLink>
                  </template>

                  <div v-else-if="searchingVendors" class="sug-state">
                    Searching vendors...
                  </div>

                  <div v-else class="sug-state">
                    No vendor matched "{{ q.trim() }}"
                  </div>

                  <NuxtLink
                    :to="{ path: '/vendors', query: { q: q.trim() } }"
                    class="sug-all"
                    @click="searchOpen = false"
                  >
                    See all vendors for "{{ q.trim() }}"
                  </NuxtLink>
                </div>
              </form>

              <!-- What the app actually does, one tap from the field. -->
              <div class="modes">
                <NuxtLink to="/vendors" class="mode">
                  <UtensilsCrossed class="w-4 h-4" aria-hidden="true" />
                  Order food
                </NuxtLink>
                <button type="button" class="mode" @click="showStartGroupModal = true">
                  <Users class="w-4 h-4" aria-hidden="true" />
                  Group order
                </button>
                <NuxtLink to="/dashboard/recurring-orders" class="mode">
                  <Repeat class="w-4 h-4" aria-hidden="true" />
                  Meal autopilot
                </NuxtLink>
                <NuxtLink to="/errands/custom" class="mode">
                  <PackageSearch class="w-4 h-4" aria-hidden="true" />
                  Custom errand
                </NuxtLink>
              </div>

              <p class="hint">
                <span class="hint-dot" aria-hidden="true"></span>
                {{ hintText }}
              </p>

              <NuxtLink v-if="isChristmasSeason" to="/christmas" class="xmas-link">
                <span aria-hidden="true">🎄</span>
                Christmas on Erranders
                <ArrowRight class="w-3.5 h-3.5" aria-hidden="true" />
              </NuxtLink>
            </div>
          </div>

          <!-- Play/pause hidden with the tabs; there is nothing to pause.
          <button
          type="button"
          class="play-btn"
          :aria-label="running ? 'Pause slides' : 'Play slides'"
          @click="toggleRunning"
          >
          <span v-if="running" class="icon">II</span>
          <span v-else class="icon">▶</span>
          {{ running ? 'Pause' : 'Play' }}
          </button>
          -->
        </div>

        <!-- The ticket. Same object each slide, different contents. -->
        <div class="ticket-wrap">
          <div :key="`t-${index}-${changeId}`" class="ticket" aria-hidden="true">
            <span v-if="isChristmasSeason" class="ticket-seal">
              <strong>25</strong>
              <small>DEC</small>
            </span>
            <div class="ticket-top">
              <p class="ticket-status">{{ current.ticket.status }}</p>
              <p class="ticket-item">{{ current.ticket.title }}</p>
              <p class="ticket-vendor">{{ current.ticket.sub }}</p>

              <div class="progress">
                <span
                  v-for="(step, i) in current.ticket.steps"
                  :key="step"
                  class="prog"
                  :class="{ done: i <= current.ticket.at }"
                />
              </div>
              <div class="progress-labels">
                <span v-for="step in current.ticket.steps" :key="step">{{ step }}</span>
              </div>
            </div>

            <div class="ticket-stub">
              <p class="stub-label">{{ current.ticket.stubLabel }}</p>
              <p class="stub-value">{{ current.ticket.stubValue }}</p>
              <div class="perforation"></div>
              <p class="stub-note">{{ current.ticket.stubNote }}</p>
            </div>

            <span class="notch left" aria-hidden="true" />
            <span class="notch right" aria-hidden="true" />
          </div>
        </div>
      </section>

            <!-- Erranders Wrapped seasonal entry -->
      <section v-if="isWrappedSeason" class="mx-auto max-w-6xl px-4 pb-10 pt-4 sm:px-6 lg:px-10">
        <div class="relative overflow-hidden rounded-[26px] bg-[#14110e] px-6 py-7 text-white shadow-[0_24px_60px_-30px_rgba(20,17,14,0.7)] sm:px-9 sm:py-8">
          <div class="pointer-events-none absolute -right-8 -top-12 h-48 w-48 rounded-full bg-[#F26A2E]/20 blur-3xl" aria-hidden="true" />
          <div class="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div class="max-w-xl">
              <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F26A2E]">Season reward · Erranders Wrapped {{ wrappedYear }}</p>
              <h2 class="mt-2 font-serif text-3xl leading-[0.95] tracking-[-0.04em] sm:text-4xl">
                Your year on campus,<br /><span class="italic text-[#F26A2E]">wrapped.</span>
              </h2>
              <p class="mt-3 max-w-md text-sm leading-6 text-white/65">
                Your orders, your favourite vendor, and the Errand Ninja who knows your hostel better than Google Maps.
              </p>
              <div class="wrapped-reward-row">
                <span class="wrapped-reward-badge">Season pass</span>
                <span class="wrapped-reward-level">Level 7 · Courier</span>
                <span class="wrapped-reward-xp">+220 XP unlocked</span>
              </div>
            </div>
            <div class="flex shrink-0 flex-col items-start gap-3 sm:items-end">
              <div class="flex items-center gap-2" aria-hidden="true">
                <span class="grid h-10 w-10 place-items-center rounded-xl bg-white text-xl">🍗</span>
                <span class="grid h-10 w-10 place-items-center rounded-xl bg-white text-xl">🛵</span>
                <span class="grid h-10 w-10 place-items-center rounded-xl bg-white text-lg text-[#F26A2E]">✦</span>
              </div>
              <NuxtLink to="/wrapped" class="inline-flex items-center gap-2 rounded-xl bg-[#F26A2E] px-5 py-3 text-sm font-extrabold text-white transition-transform hover:-translate-y-0.5">
                Open my Wrapped
                <ArrowRight class="h-4 w-4" aria-hidden="true" />
              </NuxtLink>
            </div>
          </div>

        </div>
      </section>

      <div class="campaign-hud" role="group" aria-label="Campus campaign: level 7 courier, quest 02 campus loot board, reward 25 XP">
        <span class="campaign-level" aria-hidden="true">7</span>
        <div class="campaign-copy">
          <span class="campaign-kicker">Campus campaign</span>
          <strong>Quest 02 · Campus loot board</strong>
        </div>
        <div class="campaign-meter" aria-hidden="true"><span style="width: 64%"></span></div>
        <span class="campaign-coin" aria-hidden="true">₦</span>
        <span class="campaign-reward">+25 XP</span>
      </div>

      <!-- Discover shelves: Recommended / New / Trending -->
      <section class="disc">
        <div class="disc-top">
          <div class="disc-top-head">
            <p class="disc-eyebrow">CAMPUS LOOT BOARD · LIVE STORES</p>
            <span class="disc-xp-pill">Open loot · +25 XP</span>
          </div>
          <div v-if="openVendors.length" class="disc-tabs" role="tablist" aria-label="Discover vendors">
            <button type="button" class="disc-tab" :class="{ 'is-active': discoverTab === 'recommended' }" role="tab" :aria-selected="discoverTab === 'recommended'" @click="jumpDiscover('recommended')">
              <Heart class="h-3.5 w-3.5" aria-hidden="true" /> Recommended
            </button>
            <button type="button" class="disc-tab is-new" :class="{ 'is-active': discoverTab === 'new' }" role="tab" :aria-selected="discoverTab === 'new'" @click="jumpDiscover('new')">
              <Sparkles class="h-3.5 w-3.5" aria-hidden="true" /> New to Erranders <span class="disc-tab-badge">New</span>
            </button>
            <button type="button" class="disc-tab" :class="{ 'is-active': discoverTab === 'trending' }" role="tab" :aria-selected="discoverTab === 'trending'" @click="jumpDiscover('trending')">
              <Flame class="h-3.5 w-3.5" aria-hidden="true" /> Trending
            </button>
          </div>
        </div>

        <div v-if="loading" class="disc-skeleton-wrap">
          <div v-for="i in 4" :key="`disc-sk-${i}`" class="disc-skeleton" />
        </div>

        <div v-else-if="!openVendors.length" class="resting">
          <div class="resting-copy">
            <p class="resting-kicker"><Moon class="h-3.5 w-3.5" aria-hidden="true" /> CAMPUS IS ON A LITTLE BREAK</p>
            <h3>Good things are<br /><em>worth the wait.</em></h3>
            <p class="resting-lead">
              {{ closedCount }} campus stores are taking a breather. Here are the first ones back — peek at their menu now and be ready when they reopen.
            </p>
            <div class="resting-actions">
              <NuxtLink to="/vendors" class="resting-all">Browse all stores <ArrowRight class="h-4 w-4" aria-hidden="true" /></NuxtLink>
            </div>
          </div>

          <div v-if="restingVendors.length" class="resting-grid">
            <NuxtLink v-for="vendor in restingVendors" :key="vendor._id" :to="`/vendors/${vendor._id}`" class="resting-store">
              <div class="resting-media">
                <img v-if="vendorImage(vendor)" :src="vendorImage(vendor)" :alt="cleanName(vendor.storeName)" loading="lazy" />
                <span v-else class="resting-fallback">{{ cleanName(vendor.storeName).slice(0, 2).toUpperCase() }}</span>
                <span class="resting-back"><Clock class="h-3 w-3" aria-hidden="true" /> Back {{ nextOpenLabel(vendor) }}</span>
              </div>
              <p class="resting-name">{{ cleanName(vendor.storeName) }}</p>
              <p class="resting-meta">{{ categoryLabel(vendor.category) }}</p>
            </NuxtLink>
          </div>
        </div>

        <div v-else class="disc-shelves">
          <section v-for="shelf in discoverShelves" :id="`disc-${shelf.key}`" :key="shelf.key" class="disc-shelf" :class="`is-${shelf.variant}`">
            <div class="disc-panel-head">
              <div class="disc-panel-head-copy">
                <span v-if="shelf.icon" class="disc-panel-icon"><component :is="shelf.icon" class="h-5 w-5" aria-hidden="true" /></span>
                <div>
                  <h2>{{ shelf.title }} <em>{{ shelf.accent }}</em></h2>
                  <p>{{ shelf.subtitle }}</p>
                </div>
              </div>
              <div class="disc-panel-head-side">
                <span class="disc-quest-pill">{{ shelf.quest }} <b>{{ shelf.xp }}</b></span>
                <NuxtLink to="/vendors" class="disc-see">See all <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" /></NuxtLink>
              </div>
            </div>

            <div class="disc-rail-wrap">
              <div class="disc-rail" :ref="(el) => setDiscoverRail(el, shelf.key)">
                <article v-for="(vendor, vendorIndex) in shelf.vendors" :key="vendor._id" class="disc-card">
                  <NuxtLink :to="`/vendors/${vendor._id}`" class="disc-card-link">
                    <div class="disc-card-media">
                      <img v-if="vendorImage(vendor)" :src="vendorImage(vendor)" :alt="cleanName(vendor.storeName)" loading="lazy" />
                      <div v-else class="disc-photo-fallback">Store photo</div>
                      <span v-if="shelf.badge" class="disc-badge" :class="{ 'is-new': shelf.badge === 'New' }">{{ shelf.badge }}</span>
                      <span class="disc-time"><Clock class="h-3 w-3" aria-hidden="true" /> {{ vendor.preparationTime || 15 }} min</span>
                      <span v-if="shelf.ranked" class="disc-rank">{{ vendorIndex + 1 }}</span>
                    </div>
                    <div class="disc-card-body">
                      <div class="disc-card-title">
                        <h3>{{ cleanName(vendor.storeName) }}</h3>
                        <span v-if="shelf.showRating" class="disc-rating"><Star class="h-3 w-3" aria-hidden="true" /> {{ Number(vendor.rating || 5).toFixed(1) }}</span>
                      </div>
                      <p class="disc-card-meta">
                        <span>{{ categoryLabel(vendor.category) }}</span>
                        <span class="disc-meta-dot" aria-hidden="true">·</span>
                        <span class="disc-open"><i /> {{ vendor.isOpen === false ? 'Closed' : 'Open now' }}</span>
                      </p>
                      <p v-if="shelf.key === 'new'" class="disc-no-reviews">No reviews yet</p>
                    </div>
                  </NuxtLink>
                  <button type="button" class="disc-fav" :class="{ 'is-fav': isVendorFavorited(String(vendor._id)) }" :aria-label="favoriteLabel(vendor)" @click.stop="toggleVendorFavorite(vendor)">
                    <Heart class="h-4 w-4" :fill="isVendorFavorited(String(vendor._id)) ? 'currentColor' : 'none'" aria-hidden="true" />
                  </button>
                </article>

                <NuxtLink v-if="shelf.key === 'new'" to="/vendors" class="disc-card disc-new-cta">
                  <p>Be the first to<br /><em>order.</em></p>
                  <span>See all new <ArrowRight class="h-4 w-4" aria-hidden="true" /></span>
                </NuxtLink>
              </div>
              <button type="button" class="disc-arrow" :aria-label="`Scroll ${shelf.title} stores`" @click="scrollDiscover(shelf.key, 1)">
                <ArrowRight class="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>
      </section>

            <!-- How it works + more ways: editorial two-column layout. -->
      <section class="hiw">
        <div class="campaign-hud">
          <span class="campaign-level" aria-hidden="true">7</span>
          <div class="campaign-copy">
            <span class="campaign-kicker">Campus campaign</span>
            <strong>Quest 03 · How a run works</strong>
          </div>
          <div class="campaign-meter" aria-hidden="true"><span style="width: 78%"></span></div>
          <span class="campaign-coin" aria-hidden="true">₦</span>
          <span class="campaign-reward">+50 XP</span>
        </div>

        <div class="hiw-top">
          <div class="hiw-intro">
            <p class="hiw-kicker">✦ Three moves · one delivery</p>
            <h2>How it<br /><em>works.</em></h2>
          </div>

          <ol class="hiw-steps">
            <li class="hiw-step">
              <span class="hiw-num">1</span>
              <div class="hiw-step-body">
                <div class="hiw-step-head"><h3>Pick</h3><span class="hiw-xp">+10 XP</span></div>
                <p>Food from a campus store, or describe the errand you need run.</p>
                <div class="hiw-chips">
                  <NuxtLink to="/vendors" class="hiw-chip is-dark">Campus store</NuxtLink>
                  <NuxtLink to="/errands/custom" class="hiw-chip is-line">Describe an errand</NuxtLink>
                </div>
              </div>
            </li>
            <li class="hiw-step">
              <span class="hiw-num">2</span>
              <div class="hiw-step-body">
                <div class="hiw-step-head"><h3>Pay</h3><span class="hiw-xp">+25 XP</span></div>
                <p>Card or wallet. For errands, your price is held until a rider takes it.</p>
                <div class="hiw-chips">
                  <span class="hiw-chip is-dark">Card</span>
                  <span class="hiw-chip is-line">Wallet</span>
                  <span class="hiw-chip is-warm">◉ Price held</span>
                </div>
              </div>
            </li>
            <li class="hiw-step">
              <span class="hiw-num">3</span>
              <div class="hiw-step-body">
                <div class="hiw-step-head"><h3>Get it</h3><span class="hiw-xp">+50 XP</span></div>
                <p>A student rider brings it to your hostel and asks for your PIN.</p>
                <div class="hiw-pin" aria-label="Delivery PIN 4821"><span>4</span><span>8</span><span>2</span><span class="is-last">1</span></div>
              </div>
            </li>
          </ol>
        </div>

        <p class="hiw-kicker hiw-more-kicker">✦ Side quests · More than food · more ways to Erranders</p>

        <div class="hiw-cards">
          <NuxtLink to="/errands/custom" class="hiw-card hiw-errand">
            <div class="hiw-card-copy">
              <div class="hiw-card-meta"><p class="hiw-tag">Side quest · Errands</p><span class="hiw-card-xp">+100 XP</span></div>
              <h3>Set your price.<br /><em>A student runs it.</em></h3>
              <p class="hiw-copy">Laundry, documents, groceries, anything legal. Chat with your rider while they are on the way.</p>
              <span class="hiw-card-btn is-salmon">Request an errand <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" /></span>
            </div>
            <div class="hiw-mock hiw-mock-errand">
              <div class="hiw-mock-head"><span>Collect my laundry from Block B</span><span class="hiw-fee">FEE HELD</span></div>
              <div class="hiw-price"><strong>₦1,200</strong><span>your price</span></div>
              <div class="hiw-rider">Rider: On my way to your hostel</div>
              <div class="hiw-chat">Great, I'm at the gate</div>
            </div>
          </NuxtLink>

          <NuxtLink to="/dashboard/recurring-orders" class="hiw-card hiw-meals">
            <div class="hiw-card-copy">
              <div class="hiw-card-meta"><p class="hiw-tag">Side quest · Meal Autopilot</p><span class="hiw-card-xp">+150 XP</span></div>
              <h3>Lunch, every day,<br /><em>without asking twice.</em></h3>
              <span class="hiw-card-btn is-dark">Set it up <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" /></span>
            </div>
            <div class="hiw-mock hiw-mock-meal">
              <div class="hiw-meal-head"><span>Tomorrow, 1:00 pm</span><span>✓ Scheduled</span></div>
              <div class="hiw-meal-row"><strong>Jollof rice and chicken</strong><span>Waris Kitchen</span></div>
              <div class="hiw-meal-row"><strong>Chilled zobo</strong><span>Drinks</span></div>
            </div>
          </NuxtLink>

          <NuxtLink to="/market-pool" class="hiw-card hiw-swap">
            <div class="hiw-card-copy">
              <div class="hiw-card-meta"><p class="hiw-tag">Side quest · Swap</p><span class="hiw-card-xp">+75 XP</span></div>
              <h3>Sell what you <em>don't</em><br /><em>use.</em></h3>
              <p class="hiw-copy">Fans, textbooks, mattresses. Cash or swap, escrow protected.</p>
              <span class="hiw-card-btn is-dark">Explore swaps <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" /></span>
            </div>
            <div class="hiw-mock hiw-mock-swap">
              <div class="hiw-swap-row"><span>Standing fan</span><b class="is-cash">Cash</b></div>
              <div class="hiw-swap-row"><span>Textbooks</span><b class="is-swap">Swap</b></div>
              <div class="hiw-swap-row"><span>Mattress</span><b class="is-escrow">◌ Escrow protected</b></div>
            </div>
          </NuxtLink>
        </div>
      </section>

    </main>

    <LandingFooter />
    <CoreStartGroupOrderModal :isOpen="showStartGroupModal" @close="showStartGroupModal = false" />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { onClickOutside } from '@vueuse/core';
import { ArrowRight, ArrowUpRight, ChevronDown, Clock, Flame, Heart, MapPin, Moon, PackageSearch, Repeat, Search, Sparkles, Star, Sun, Tag, Users, UtensilsCrossed } from 'lucide-vue-next';
import LandingNavbar from '@/components/LandingNavbar.vue';
import CoreGamifiedHome from '@/components/core/GamifiedHome.vue';
import { useLandingPage } from '@/composables/modules/landing';
import { useUser } from '@/composables/modules/auth/user';
import { useInstitution } from '@/composables/useInstitution';
import { useFavorites } from '@/composables/modules/favorites';
import { vendors_api } from '@/api_factory/modules/vendors';
import { GATEWAY_ENDPOINT } from '@/api_factory/axios.config';

definePageMeta({ layout: false });

const { loading, onlineVendors, fetchHomeData } = useLandingPage();
const { isLoggedIn } = useUser();
const { fetchFavorites, toggleFavorite, isVendorFavorited } = useFavorites();
const { institution, openPicker } = useInstitution();
const showStartGroupModal = ref(false);

const AUTO_MS = 6500;

type Ticket = {
  status: string;
  title: string;
  sub: string;
  steps: string[];
  at: number;
  stubLabel: string;
  stubValue: string;
  stubNote: string;
};

type Slide = {
  key: string;
  tab: string;
  line1: string;
  line2: string;
  sub: string;
  placeholder: string | null;
  button: string;
  route: string;
  hint: string;
  ticket: Ticket;
};

const slides: Slide[] = [
  {
    key: 'food',
    tab: 'Food',
    line1: "Don't walk down.",
    line2: 'Errand it.',
    sub: 'Food, laundry, a document, a mattress you no longer need. Someone on campus handles it.',
    placeholder: 'Jollof, suya, a cold drink',
    button: 'Order food',
    route: '/vendors',
    hint: '',
    ticket: {
      status: 'On the way',
      title: 'Jollof and chicken',
      sub: 'Waris Kitchen',
      steps: ['Placed', 'Picked up', 'On the way', 'Arrived'],
      at: 2,
      stubLabel: 'Delivery PIN',
      stubValue: '3 8 8 8',
      stubNote: 'Give it to your rider when they arrive',
    },
  },
  {
    key: 'errand',
    tab: 'Errand',
    line1: "Can't go?",
    line2: 'Errand it.',
    sub: 'Laundry, documents, groceries. A student runner picks it up. You set the fee.',
    placeholder: 'Pick up my laundry from Block B',
    button: 'Send errand',
    route: '/errands/custom',
    hint: 'Your fee is held until a runner accepts',
    ticket: {
      status: 'Runner accepted',
      title: 'Laundry pickup, Block B',
      sub: 'Chidi accepted your fee',
      steps: ['Posted', 'Accepted', 'Picked up', 'Done'],
      at: 1,
      stubLabel: 'Delivery PIN',
      stubValue: '5 2 1 4',
      stubNote: 'Give it to your runner when they arrive',
    },
  },
  {
    key: 'meals',
    tab: 'Meals',
    line1: 'Hungry later?',
    line2: 'Plan it.',
    sub: 'Pick your meals for the week once. We place each order and deliver it on time.',
    placeholder: null,
    button: 'Set up Meal Autopilot',
    route: '/dashboard/recurring-orders',
    hint: 'Orders are placed and delivered on schedule',
    ticket: {
      status: 'Scheduled',
      title: 'Jollof rice and chicken',
      sub: 'Waris Kitchen',
      steps: ['Planned', 'Ordered', 'On the way', 'Arrived'],
      at: 0,
      stubLabel: 'Next order',
      stubValue: 'Tue 1:00 pm',
      stubNote: 'Repeats every Tuesday',
    },
  },
  {
    key: 'group',
    tab: 'Group',
    line1: 'Eating alone?',
    line2: 'Split it.',
    sub: 'One cart, many people. Everyone adds their own food and the host pays once.',
    placeholder: 'Start a group order',
    button: 'Start a group',
    route: '/dashboard/group-orders',
    hint: 'Everyone pays their own share',
    ticket: {
      status: 'Waiting on 2 people',
      title: 'Room 342 lunch',
      sub: '4 people, one cart',
      steps: ['Opened', 'Joined', 'Ready', 'Paid'],
      at: 1,
      stubLabel: 'Invite code',
      stubValue: '4 B 2 K',
      stubNote: 'Share it with your roommates',
    },
  },
  {
    key: 'pharmacy',
    tab: 'Pharmacy',
    line1: 'Not feeling well?',
    line2: 'We bring it.',
    sub: 'Upload a prescription. A pharmacist checks it before anything leaves the counter.',
    placeholder: 'Paracetamol, cough syrup, plasters',
    button: 'Order medicine',
    route: '/vendors?category=pharmacy',
    hint: 'A pharmacist reviews every order',
    ticket: {
      status: 'Pharmacist reviewing',
      title: 'Amoxicillin 500mg',
      sub: 'Prescription uploaded',
      steps: ['Sent', 'Reviewed', 'Packed', 'Delivered'],
      at: 1,
      stubLabel: 'Order',
      stubValue: 'RX 2401',
      stubNote: 'Checked before it is dispatched',
    },
  },
  {
    key: 'market',
    tab: 'Market',
    line1: 'Shopping for many?',
    line2: 'Buy in bulk.',
    sub: 'Pool an order with other students and pay wholesale prices on the staples you share.',
    placeholder: 'Rice, oil, beans',
    button: 'Start a pool',
    route: '/market-pool',
    hint: 'Pay your share when the pool closes',
    ticket: {
      status: 'Pool filling',
      title: 'Rice, 50kg bag',
      sub: '6 of 10 joining',
      steps: ['Opened', 'Filling', 'Ordered', 'Shared'],
      at: 1,
      stubLabel: 'Your share',
      stubValue: '4,200',
      stubNote: 'Charged when the pool closes',
    },
  },
  {
    key: 'swap',
    tab: 'Swap',
    line1: "Don't dump it.",
    line2: 'Swap it.',
    sub: 'Turn an old fan, textbooks or a mattress into cash, or trade with verified students.',
    placeholder: 'What do you want to sell or swap?',
    button: 'List an item',
    route: '/market-pool',
    hint: 'Payment is held safely. No listing fees',
    ticket: {
      status: 'Offer received',
      title: 'Standing fan, 18 inch',
      sub: 'Offer 12,000',
      steps: ['Listed', 'Offer', 'Agreed', 'Paid'],
      at: 1,
      stubLabel: 'Held safely',
      stubValue: '12,000',
      stubNote: 'Released when you both agree',
    },
  },
];

/**
 * The hero copy from before the rebuild. Eight messages in the three campus languages plus the
 * plain one, rotating every five seconds, exactly as they were.
 */
type HeroMessage = { eyebrow: string; headlinePrefix: string; headlineHighlight: string; subtext: string };

const heroMessages: HeroMessage[] = [
 // 1. Pidgin (Campus Heat / Chill)
 {
 eyebrow: 'The sun is outside fighting everybody? Omo, rest!',
 headlinePrefix: 'Sun dey bake everybody outside?',
 headlineHighlight: 'Omo, Rest & Just Errand It! ',
 subtext: 'You stay cool in your hostel, we run the trek — hot food, cold drinks & packages delivered to your room! ',
 },
 // 2. Campus Slang (Downstairs Trek / Urgent Items)
 {
 eyebrow: 'Why bother trekking downstairs to pick up anything? ',
 headlinePrefix: 'Trek downstairs under this sun?',
 headlineHighlight: 'Just Errand It to Your Door! ',
 subtext: 'Some errands can wait, but that urgent package or warm meal? Errand Ninjas deliver straight to your floor.',
 },
 // 3. Yorùbá (Comfort & Doorstep Service)
 {
 eyebrow: 'Oòrùn ń jó gbogbo èèyàn níta campus? ',
 headlinePrefix: 'Kí ló dé tí wàá fi fìyà jẹ ara ẹ?',
 headlineHighlight: 'Jókòó, Kàn Errand It! ',
 subtext: 'Má ṣe yọ ara ẹ lẹ́nu rárá. Ìwọ fọkàn balẹ̀ sínú hostel, àwọn Ninjas wa yóò gbé oúnjẹ dídùn dé bá ẹ!',
 },
 // 4. Campus Slang (8am Lecture Hunger / Meal Schedule)
 {
 eyebrow: 'Entering 8am class on an empty stomach? Never again! ⏰',
 headlinePrefix: 'Hungry for 8am lecture?',
 headlineHighlight: 'Auto-pilot with Meal Schedule! ',
 subtext: 'Schedule breakfast and lunch ahead of time. Hot meals arrive right on cue before your first lecture starts.',
 },
 // 5. Igbo (Rest & Rapid Errands)
 {
 eyebrow: 'Anwụ na-eti mmadụ niile na campus taa? ',
 headlinePrefix: 'Gịnị mere ị ga-eji gbaa ọsọ n\'anwụ?',
 headlineHighlight: 'Nọrọ Hostel, Just Errand It! ',
 subtext: 'Nwanne, zuru ike na hostel! Anyị ga-agbara gị ọsọ weta nri ụtọ na ngwugwu ọbụla bịarute gị aka.',
 },
 // 6. Pidgin (Roommates / Group Orders)
 {
 eyebrow: 'Delivery fee dey choke you and your roommates? ',
 headlinePrefix: 'Why pay solo delivery fee?',
 headlineHighlight: 'Split Am With Group Orders! ',
 subtext: 'Team up with your roomies or course mates, order together from your favorite vendors, and divide the cost sharp-sharp!',
 },
 // 7. Hausa (Peace of Mind & Hot Meals)
 {
 eyebrow: 'Rana tana kona mutane a harabar makaranta? ',
 headlinePrefix: 'Kada ka wahalar da kanka a waje,',
 headlineHighlight: 'Kawai Errand It! ',
 subtext: 'Huta a daki lafiya! Ninjas zasu kawo maka abinci mai dumi da dukkan kayan bukata har kofar dakinka.',
 },
 // 8. Campus Relatable (The Classic Erranders Promise)
 {
 eyebrow: 'Why trek from New Hall to Gate under scorching sun? ',
 headlinePrefix: 'Why stress yourself on campus?',
 headlineHighlight: 'Just Errand It! ',
 subtext: 'From cafeteria meals to boutique items, pharmacy runs, and market pickups — consider it handled with speed.',
 },
];

const phrase = ref(0);
let phraseTimer: ReturnType<typeof setInterval> | null = null;
const phraseText = computed(() => heroMessages[phrase.value % heroMessages.length]);

const isChristmasSeason = computed(() => new Date().getMonth() === 11);
const isWrappedSeason = computed(() => new Date().getMonth() === 11);
const wrappedYear = new Date().getFullYear();

/* Date-gated banner: visible from the day before the drop until the final midnight. */
const blackFridayWindow = () => {
  const t = Date.now();
  return (
    t >= new Date('2026-12-09T00:00:00+01:00').getTime() &&
    t < new Date('2026-12-14T00:00:00+01:00').getTime()
  );
};
// Client-rendered app: computing at setup keeps the hero from jumping when the banner appears.
const showBlackFriday = ref(typeof window !== 'undefined' ? blackFridayWindow() : false);

const bfTicker = [
  '15 coupons · 11–13 December',
  'Free delivery up to ₦300',
  '₦1,000 off orders ₦3,000+',
  '₦2,000 off orders ₦4,000+',
  '₦500 off orders ₦1,500+',
  'One code per order',
];
// Two identical runs make the -50% marquee loop seamless.
const bfTickerLoop = [...bfTicker, ...bfTicker];

/* Live countdown in the landing banner, driven by the same coupon records as the board. */
const bfPromos = ref<any[]>([]);
const bfNow = ref(Date.now());
let bfClockTimer: ReturnType<typeof setInterval> | null = null;

const bfCountdown = computed(() => {
  const starts = bfPromos.value
    .map((promo) => new Date(promo.startsAt).getTime())
    .filter((time) => Number.isFinite(time))
    .sort((a, b) => a - b);
  const ends = bfPromos.value
    .map((promo) => new Date(promo.expiresAt).getTime())
    .filter((time) => Number.isFinite(time))
    .sort((a, b) => a - b);
  if (!starts.length || !ends.length) return null;

  const firstStart = starts[0];
  const lastEnd = ends[ends.length - 1];
  const future = starts.filter((time) => time > bfNow.value);
  const target = future.length ? future[0] : lastEnd;
  if (bfNow.value >= lastEnd) return null;

  const label = bfNow.value < firstStart
    ? 'First drop in'
    : future.length
      ? 'Next drop in'
      : 'Ends in';
  const diff = Math.max(0, target - bfNow.value);
  const pad = (value: number) => String(value).padStart(2, '0');
  return {
    label,
    parts: [
      pad(Math.floor(diff / 86_400_000)),
      pad(Math.floor((diff % 86_400_000) / 3_600_000)),
      pad(Math.floor((diff % 3_600_000) / 60_000)),
      pad(Math.floor((diff % 60_000) / 1000)),
    ],
  };
});

const startBlackFridayClock = () => {
  if (bfClockTimer) clearInterval(bfClockTimer);
  bfNow.value = Date.now();
  bfClockTimer = setInterval(() => {
    bfNow.value = Date.now();
  }, 1000);
};

const loadBlackFridayCountdown = async () => {
  if (!showBlackFriday.value) return;
  try {
    const res = await GATEWAY_ENDPOINT.get('/promo-codes/campaigns/black-friday-2026');
    const data = res?.data;
    bfPromos.value = Array.isArray(data) ? data : [];
  } catch {
    bfPromos.value = [];
  }
};
const daysToChristmas = computed(() => {
  const now = new Date();
  const christmas = new Date(now.getFullYear(), 11, 25);
  return Math.max(0, Math.ceil((christmas.getTime() - now.getTime()) / 86400000));
});
const christmasConfetti = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37 + 9) % 100,
  top: (i * 53 + 7) % 100,
  size: 3 + (i % 3) * 2,
  color: ['#f26a2e', '#2f6b4f', '#c64b3c'][i % 3],
  delay: (i * 0.7) % 5,
}));

const startPhrases = () => {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  phraseTimer = setInterval(() => {
    phrase.value = (phrase.value + 1) % heroMessages.length;
  }, 5000);
};

const index = ref(0);
const q = ref('');
const current = computed(() => slides[index.value]);

const openCount = computed(
  () => (onlineVendors.value || []).filter((v: any) => v?.isOpen !== false).length,
);
const hintText = computed(() =>
  current.value.key === 'food'
    ? `${openCount.value} ${openCount.value === 1 ? 'store' : 'stores'} open now`
    : current.value.hint,
);

const running = ref(false);
const runId = ref(0);
const changeId = ref(0);
const pausedByPointer = ref(false);
const pausedByFocus = ref(false);
const stoppedByPerson = ref(false);
let timer: ReturnType<typeof setInterval> | null = null;

const reduced = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const clearTimer = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

const advance = () => {
  index.value = (index.value + 1) % slides.length;
  changeId.value += 1;
  runId.value += 1;
};

const start = () => {
  if (reduced()) return;
  clearTimer();
  running.value = true;
  stoppedByPerson.value = false;
  runId.value += 1;
  timer = setInterval(advance, AUTO_MS);
};

const stop = (byPerson = false) => {
  clearTimer();
  running.value = false;
  if (byPerson) stoppedByPerson.value = true;
};

const toggleRunning = () => {
  if (running.value) stop(false);
  else start();
};

/** Any deliberate choice stops autoplay until Play is pressed again. */
const select = (i: number) => {
  index.value = i;
  changeId.value += 1;
  runId.value += 1;
  stop(true);
};

/**
 * Live vendor autocomplete: filters loaded vendors immediately on every keystroke and
 * merges debounced backend search results so all matching stores appear seamlessly.
 */
const searchOpen = ref(false);
const searchingVendors = ref(false);
const remoteVendors = ref<any[]>([]);
const xmasSearchRef = ref<HTMLElement | null>(null);
const heroSearchRef = ref<HTMLElement | null>(null);

onClickOutside(xmasSearchRef, () => { searchOpen.value = false; });
onClickOutside(heroSearchRef, () => { searchOpen.value = false; });

const onSearchInput = () => {
  searchOpen.value = q.value.trim().length > 0;
};

let searchSeq = 0;
let searchDebounce: ReturnType<typeof setTimeout> | null = null;

watch(q, (val) => {
  const term = String(val || '').trim();
  if (searchDebounce) clearTimeout(searchDebounce);
  if (!term) {
    remoteVendors.value = [];
    searchingVendors.value = false;
    searchOpen.value = false;
    return;
  }
  searchOpen.value = true;
  searchingVendors.value = true;
  const seq = ++searchSeq;
  searchDebounce = setTimeout(async () => {
    try {
      const res = await vendors_api.getAll({ search: term, limit: 12 });
      if (seq !== searchSeq) return;
      const raw = res.data?.vendors || res.data?.data?.vendors || res.data || [];
      remoteVendors.value = Array.isArray(raw) ? raw : [];
    } catch {
      if (seq === searchSeq) remoteVendors.value = [];
    } finally {
      if (seq === searchSeq) searchingVendors.value = false;
    }
  }, 200);
});

const suggestions = computed(() => {
  const term = q.value.trim().toLowerCase();
  if (!term) return [];
  const localMatches = (onlineVendors.value || []).filter((v: any) => {
    const tags = Array.isArray(v?.tags) ? v.tags.join(' ') : '';
    const hay = `${v?.storeName || ''} ${v?.category || ''} ${tags} ${v?.description || ''}`.toLowerCase();
    return hay.includes(term);
  });
  const combined = [...localMatches, ...(remoteVendors.value || [])];
  const deduped = Array.from(new Map(combined.filter((v: any) => v?._id).map((v: any) => [String(v._id), v])).values());
  return deduped.slice(0, 6);
});

const showSearchDropdown = computed(() => searchOpen.value && q.value.trim().length >= 1);

const go = () => {
  const term = q.value?.trim() ?? '';
  searchOpen.value = false;
  if (!term) {
    navigateTo('/vendors');
    return;
  }
  navigateTo({ path: '/vendors', query: { q: term } });
};

// Swipe
let touchX = 0;
const onTouchStart = (e: TouchEvent) => {
  touchX = e.changedTouches[0]?.clientX ?? 0;
};
const onTouchEnd = (e: TouchEvent) => {
  const dx = (e.changedTouches[0]?.clientX ?? 0) - touchX;
  if (Math.abs(dx) < 48) return;
  const next = dx < 0 ? index.value + 1 : index.value - 1;
  select((next + slides.length) % slides.length);
};

const onTabKey = (e: KeyboardEvent) => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  e.preventDefault();
  const next = e.key === 'ArrowRight' ? index.value + 1 : index.value - 1;
  const at = (next + slides.length) % slides.length;
  select(at);
  const el = document.getElementById(`tab-${slides[at].key}`);
  el?.focus();
};


const year = new Date().getFullYear();

const openVendors = computed(() =>
  (onlineVendors.value || []).filter((v: any) => v?.isOpen !== false),
);

const rail = ref<HTMLElement | null>(null);
const scrollRail = (dir: number) => {
  const el = rail.value;
  if (!el) return;
  el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.8), behavior: 'smooth' });
};
/**
 * Shops that joined recently.
 *
 * A student will not scroll an alphabetical list to find a new pharmacy; a "new" shelf answers "what changed" in one glance. It disappears entirely when
 * nothing has been added in the window, rather than sitting there empty.
 */
const NEW_WINDOW_DAYS = 30;
const newVendors = computed(() => {
  const cutoff = Date.now() - NEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return (onlineVendors.value || [])
    .filter((v: any) => {
      const created = v?.createdAt ? new Date(v.createdAt).getTime() : 0;
      return created && created >= cutoff;
    })
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);
});

const discoverTab = ref<'recommended' | 'new' | 'trending'>('recommended');
const discoverRailEls = new Map<string, HTMLElement>();
const setDiscoverRail = (el: any, key: string) => {
  if (el) discoverRailEls.set(key, el as HTMLElement);
  else discoverRailEls.delete(key);
};
const scrollDiscover = (key: string, direction: number) => {
  const el = discoverRailEls.get(key);
  if (!el) return;
  el.scrollBy({ left: direction * Math.max(el.clientWidth * 0.8, 300), behavior: 'smooth' });
};
const jumpDiscover = (key: 'recommended' | 'new' | 'trending') => {
  discoverTab.value = key;
  if (typeof document !== 'undefined') {
    document.getElementById(`disc-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};
const favoriteLabel = (vendor: any) => `${isVendorFavorited(String(vendor._id)) ? 'Remove' : 'Add'} ${cleanName(vendor.storeName)} ${isVendorFavorited(String(vendor._id)) ? 'from' : 'to'} favourites`;
const toggleVendorFavorite = async (vendor: any) => {
  if (!isLoggedIn.value) return;
  await toggleFavorite({ vendorId: String(vendor._id) });
};
const recommendedVendors = computed(() => [...(openVendors.value || [])].slice(0, 8));
const newShelfVendors = computed(() => {
  const fresh = newVendors.value || [];
  if (fresh.length) return fresh.slice(0, 3);
  return [...(openVendors.value || [])]
    .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, 3);
});
const trendingVendors = computed(() =>
  [...(openVendors.value || [])]
    .sort((a: any, b: any) => {
      const orders = Number(b.totalOrders || 0) - Number(a.totalOrders || 0);
      if (orders !== 0) return orders;
      return Number(b.rating || 0) - Number(a.rating || 0);
    })
    .slice(0, 4),
);
const discoverShelves = computed(() => [
  {
    key: 'recommended',
    variant: 'light',
    title: 'Recommended',
    accent: 'for you.',
    subtitle: 'Featured vendors, open and ready to deliver.',
    quest: 'Featured loot',
    xp: '+10 XP',
    vendors: recommendedVendors.value,
    badge: 'Featured',
    showRating: true,
    ranked: false,
    icon: null as any,
  },
  {
    key: 'new',
    variant: 'new',
    title: 'New to',
    accent: 'Erranders.',
    subtitle: 'Just joined. Fresh vendors, no reviews yet.',
    quest: 'Fresh drop',
    xp: '+15 XP',
    vendors: newShelfVendors.value,
    badge: 'New',
    showRating: false,
    ranked: false,
    icon: Sparkles,
  },
  {
    key: 'trending',
    variant: 'dark',
    title: 'Trending',
    accent: 'this week.',
    subtitle: 'What students are ordering most right now.',
    quest: 'Hot quest',
    xp: '+20 XP',
    vendors: trendingVendors.value,
    badge: '',
    showRating: true,
    ranked: true,
    icon: Flame,
  },
]);

const closedVendors = computed(() =>
  (onlineVendors.value || []).filter((v: any) => v?.isOpen === false),
);
const closedCount = computed(() => closedVendors.value.length);
const showClosed = ref(true);
const openCategory = ref('All');
const categoryLabel = (category: any) => {
  const value = String(category || 'Store').trim();
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : 'Store';
};
const vendorImage = (vendor: any) => vendor?.banner || vendor?.logo || '';
const vendorCategories = computed(() => {
  const counts = new Map<string, number>();
  [...(openVendors.value || []), ...(closedVendors.value || [])].forEach((vendor: any) => {
    const label = categoryLabel(vendor?.category);
    if (label && label !== 'Store') counts.set(label, (counts.get(label) || 0) + 1);
  });
  const preferred = ['Restaurant', 'Food', 'Snacks', 'Eatery'];
  const ordered = preferred.filter((label) => counts.has(label));
  const extra = [...counts.keys()].filter((label) => !preferred.includes(label));
  return ['All', ...ordered, ...extra].slice(0, 5);
});
const matchesCategory = (vendor: any) => openCategory.value === 'All' || categoryLabel(vendor?.category) === openCategory.value;
const filteredOpenVendors = computed(() => (openVendors.value || []).filter(matchesCategory));
const filteredClosedVendors = computed(() => (closedVendors.value || []).filter(matchesCategory));
const heroVendor = computed(() => filteredOpenVendors.value[0]);
const featuredVendor = computed(() => filteredOpenVendors.value[1]);
const thirdVendor = computed(() => filteredOpenVendors.value[2]);
const openTime = (vendor: any) => {
  const raw = vendor?.openingTime || vendor?.opensAt || vendor?.businessHours?.open || vendor?.openTime || '';
  const match = String(raw).match(/(\d{1,2}:\d{2})/);
  return match ? match[1].padStart(5, '0') : 'Opens later';
};
const closedGroups = computed(() => {
  const groups = new Map<string, any[]>();
  filteredClosedVendors.value.forEach((vendor: any) => {
    const time = openTime(vendor);
    groups.set(time, [...(groups.get(time) || []), vendor]);
  });
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([time, vendors]) => ({ time, vendors }));
});

const nextOpenRaw = (vendor: any) => {
  const status = String(vendor?.statusMessage || '');
  const fromStatus = status.match(/Opens at\s+(\d{1,2}:\d{2})/i);
  if (fromStatus) return fromStatus[1].padStart(5, '0');
  return openTime(vendor);
};

const nextOpenLabel = (vendor: any) => {
  const raw = nextOpenRaw(vendor);
  const match = String(raw).match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return 'soon';
  const hour24 = Number(match[1]);
  const minute = match[2];
  if (!Number.isFinite(hour24)) return 'soon';
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${minute} ${suffix}`;
};

const restingVendors = computed(() =>
  [...closedVendors.value]
    .sort((a: any, b: any) => nextOpenRaw(a).localeCompare(nextOpenRaw(b)))
    .slice(0, 4),
);

/** Whatever the API calls it, show a time a student can act on. */
const opensAt = (vendor: any) => {
  const raw = vendor?.openingTime || vendor?.opensAt || vendor?.businessHours?.open || vendor?.openTime;
  return raw ? `Opens ${String(raw)}` : 'Opens later';
};

const cleanName = (name?: string) => String(name || 'Store').replace(/\s*\(demo\)\s*/i, '').trim();

const reviewCount = (vendor: any) =>
  Number(vendor?.reviewCount ?? vendor?.totalReviews ?? vendor?.reviewsCount ?? 0);
const hasReviews = (vendor: any) => reviewCount(vendor) > 0 && Number(vendor?.rating) > 0;

// Hovering or focusing the hero pauses the timer but keeps autoplay armed.
watch([pausedByPointer, pausedByFocus], ([pointer, focus]) => {
  if (stoppedByPerson.value) return;
  if (pointer || focus) clearTimer();
  else if (running.value) {
    clearTimer();
    timer = setInterval(advance, AUTO_MS);
  }
});

onBeforeUnmount(() => {
  clearTimer();
  if (phraseTimer) clearInterval(phraseTimer);
  if (bfClockTimer) clearInterval(bfClockTimer);
});

onMounted(() => {
  startPhrases();
  // The slide carousel stays off while its tabs and pause control are hidden.
  running.value = false;
  fetchHomeData();
  fetchFavorites();
  showBlackFriday.value = blackFridayWindow();
  if (showBlackFriday.value) {
    startBlackFridayClock();
    loadBlackFridayCountdown();
  }
});

useHead({
  title: 'Erranders — Making Campus Life Easier, One Errand at a Time',
  meta: [{ name: 'description', content: 'Erranders makes campus life easier, one errand at a time. Order food, send an errand, set up meal autopilot or swap what you do not use.' }],
});
</script>

<style scoped>
.landing {
  /* The navigation is pinned to the top edge, so the page starts below its height. */
  padding-top: 84px;

  /* Palette lives in assets/css/theme.css. */
  --muted: var(--mute);
  --faint: var(--mute);
  --surface: var(--card);
  /* White page, not the warm cream the theme uses elsewhere: the landing page is the first thing a student sees and the tint read as a
     filter over the whole site. */
  --page: #fdf6ef;
  --dark: var(--ink);
  --soft-orange: var(--orsoft);
  --soft-green: var(--green-soft);

  background-color: #fdf6ef;
  background-image: radial-gradient(rgba(105,72,38,.10) 1px, transparent 1px);
  background-size: 22px 22px;
  color: var(--ink);
  font-size: 15px;
  padding-bottom: 0;

  /* Nothing on this page is wider than the viewport. The rails scroll inside themselves. */
  overflow-x: clip;
}

.landing.is-christmas {
  padding-top: 0;
}

/* Header: a floating bar with margins, so it never touches the edges. */
.nav-shell {
  position: sticky;
  top: 0;
  z-index: 50;
  padding: 10px 16px;
  background: color-mix(in srgb, var(--page) 82%, transparent);
  backdrop-filter: saturate(1.2) blur(14px);
}

.nav {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 60px;
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 10px 0 14px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: var(--surface);
}

@media (min-width: 960px) {
  .nav {
    padding: 0 12px 0 16px;
  }

  .nav-link {
    padding: 9px 13px;
  }
}

.brand {
  display: flex;
  align-items: center;
  flex: none;
  height: 40px;
}

.brand-img {
  height: 26px;
  width: auto;
}

/* There is one logo asset and it is dark ink. On a dark bar it disappears, so in dark mode it is
   drawn as a white mark. A proper white logo file would be better than a filter; this is the
   fallback until one exists. */
:global(html.dark) .brand-img {
  filter: brightness(0) invert(1);
}

.nav-links {
  display: none;
  gap: 2px;
  margin-left: 18px;
}

@media (min-width: 860px) {
  .nav-links {
    display: flex;
  }
}

.nav-link {
  position: relative;
  padding: 9px 11px;
  border-radius: 10px;
  color: var(--muted);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  text-decoration: none;
  transition: color 0.15s ease, background 0.15s ease;
}

.nav-link:hover {
  color: var(--ink);
  background: var(--surface);
}

.nav-link.current {
  color: var(--ink);
  font-weight: 750;
}

/* A short orange rule under the section you are in. */
.nav-link.current::after {
  content: '';
  position: absolute;
  left: 13px;
  right: 13px;
  bottom: 2px;
  height: 2px;
  border-radius: 999px;
  background: var(--accent);
}

.nav-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-toggle {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.icon-toggle:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.ghost {
  display: none;
  padding: 9px 12px;
  border-radius: 10px;
  color: var(--ink);
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
}

.ghost:hover {
  background: var(--surface);
}

@media (min-width: 640px) {
  .ghost {
    display: inline-flex;
  }
}

.primary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 11px;
  background: var(--accent);
  color: #fff;
  font-size: 15px;
  font-weight: 750;
  text-decoration: none;
  white-space: nowrap;
}

.primary:hover {
  filter: brightness(1.04);
}

@media (max-width: 420px) {
  .primary {
    padding: 10px 13px;
    font-size: 14px;
  }
}

/* Hero: fixed heights so switching slides never moves the page. */
.xmas-landing {
  position: relative;
  z-index: 20;
  overflow-x: clip;
  overflow-y: visible;
  background-color: transparent;
  background-image: none;
  border-bottom: 1px solid rgba(115,78,43,.16);
  color: #14110e;
}

.xmas-landing-pattern {
  display: none;
}

.xmas-landing-inner {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(280px, 0.92fr);
  align-items: center;
  gap: 44px;
  max-width: 1180px;
  margin: 0 auto;
  padding: 128px 24px 58px;
}

.xmas-landing-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.xmas-landing-eyebrow {
  display: flex;
  align-items: flex-start;
  min-height: 2.6em;
  max-width: 46ch;
  margin: 0 0 8px;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.35;
  color: #b84416;
}

.xmas-landing-headline {
  display: flex;
  align-items: center;
  min-height: 2.04em;
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif !important;
  font-size: clamp(38px, 5.2vw, 62px);
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.02;
  color: #14110e;
  text-wrap: balance;
}

.xmas-landing-sub {
  max-width: 44ch;
  margin: 16px 0 0;
  font-size: 14px;
  line-height: 1.65;
  color: #6c655c;
}

.xmas-landing-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 22px;
}

.xmas-btn-gold,
.xmas-btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 12px 17px;
  border: 0;
  border-radius: 11px;
  font-size: 12.5px;
  font-weight: 800;
  text-decoration: none;
  transition: background 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}

.xmas-btn-gold {
  background: #f26a2e;
  color: #fff;
  box-shadow: 0 12px 26px rgba(242, 106, 46, 0.26);
}

.xmas-btn-gold:hover {
  background: #f57c45;
  transform: translateY(-1px);
}

.xmas-btn-ghost {
  border: 1px solid #d8d2c8;
  background: #fff;
  color: #14110e;
}

.xmas-btn-ghost:hover {
  border-color: rgba(242, 106, 46, 0.65);
  background: #fff7f2;
  color: #b84416;
}

.xmas-search {
  position: relative;
  z-index: 45;
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  max-width: 440px;
  margin-top: 18px;
  padding: 4px;
  border: 1px solid #e3ddd4;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(20, 17, 14, 0.03);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.xmas-search:focus-within {
  border-color: #f26a2e;
  box-shadow: 0 0 0 3px rgba(242, 106, 46, 0.22);
}

.xmas-search-icon {
  width: 16px;
  height: 16px;
  margin-left: 8px;
  flex: none;
  color: #8a8278;
}

.xmas-search input,
.xmas-search input:focus,
.xmas-search input:focus-visible {
  min-width: 0;
  flex: 1;
  padding: 9px 8px;
  border: 0 !important;
  outline: none !important;
  box-shadow: none !important;
  background: transparent;
  color: #14110e;
  font-size: 13px;
}

.xmas-search input::placeholder {
  color: #9c968e;
}

.xmas-search input::-webkit-search-cancel-button {
  opacity: 0.45;
}

.xmas-search button {
  flex: none;
  padding: 9px 13px;
  border: 0;
  border-radius: 8px;
  background: #f26a2e;
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.15s ease;
}

.xmas-search button:hover {
  background: #f57c45;
}

.xmas-quick {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  width: 100%;
  max-width: 440px;
  margin-top: 10px;
}

.xmas-quick-card {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  padding: 9px 10px;
  border-radius: 12px;
  border: 1px solid #e7e2da;
  background: #fff;
  color: #14110e;
  text-decoration: none;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}

.xmas-quick-card:hover {
  background: #fff7f2;
  border-color: rgba(242, 106, 46, 0.45);
  transform: translateY(-1px);
}

.xmas-quick-icon {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: rgba(242, 106, 46, 0.14);
  color: #f26a2e;
  display: grid;
  place-items: center;
  flex: none;
}

.xmas-quick-icon.is-autopilot {
  background: rgba(242, 106, 46, 0.14);
  color: #b84416;
}

.xmas-quick-text {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.xmas-quick-title {
  font-size: 12px;
  font-weight: 800;
  line-height: 1.15;
  color: #14110e;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.xmas-quick-sub {
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.2;
  color: #6c655c;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.xmas-quick-arrow {
  width: 14px;
  height: 14px;
  flex: none;
  color: #b84416;
}

.xmas-landing-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  font-size: 9.5px;
  font-weight: 600;
  color: #7a736a;
}

.xmas-count {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  padding: 5px 8px;
  border: 1px solid rgba(242, 106, 46, 0.3);
  border-radius: 999px;
  color: #b84416;
  font-weight: 800;
}

.xmas-count b {
  font-family: Georgia, serif;
  font-size: 17px;
  font-weight: 700;
}

.xmas-landing-art {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 340px;
}

.xmas-art-glow {
  display: none;
  position: absolute;
  width: 320px;
  height: 320px;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(242, 106, 46, 0.19), transparent 68%);
  filter: blur(8px);
}

.xmas-art-spark {
  display: none;
  position: absolute;
  color: #f26a2e;
  opacity: 0.7;
  animation: xmas-twinkle 4.6s ease-in-out infinite;
}

.spark-one {
  top: 9%;
  left: 8%;
  font-size: 22px;
}

.spark-two {
  top: 22%;
  right: 9%;
  font-size: 30px;
  animation-delay: 1.1s;
}

.spark-three {
  bottom: 16%;
  left: 22%;
  font-size: 17px;
  animation-delay: 2s;
}

.xmas-landing-art :deep(.christmas-gift) {
  transform: rotate(-3deg) scale(1.12);
}

@media (max-width: 860px) {
  .xmas-landing-inner {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 108px 18px 34px;
  }

  .xmas-landing-headline {
    min-height: 2.1em;
    font-size: clamp(30px, 8.6vw, 44px);
  }

  .xmas-landing-eyebrow {
    min-height: 2.7em;
    font-size: 10.5px;
  }

  .xmas-landing-sub {
    max-width: 38ch;
    font-size: 13px;
  }

  .xmas-landing-art {
    min-height: 200px;
    margin-top: 2px;
  }

  .xmas-landing-art :deep(.christmas-gift) {
    transform: rotate(-3deg) scale(0.76);
  }

  .xmas-art-glow {
    width: 220px;
    height: 220px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .xmas-art-spark {
    animation: none;
  }
}

.hero {
  position: relative;
  display: grid;
  gap: 40px;
  /* Matched to the Decluttered hero: the same container, the same two-column rhythm. */
  max-width: 1240px;
  margin: 0 auto;
  padding: 32px 20px 32px;
  min-width: 0;
  /* The hero owns the first screen: it fills the viewport under the 84px bar. */
  min-height: calc(100vh - 84px);
  min-height: calc(100svh - 84px);
  align-content: center;
}

.hero-copy,
.ticket-wrap {
  position: relative;
  z-index: 1;
}

/* Christmas dressing */
.xmas-decor {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.xmas-spiral {
  position: absolute;
  stroke-linecap: round;
  fill: none;
  opacity: 0.42;
  animation: xmas-float 16s ease-in-out infinite, ribbon-sway 18s ease-in-out infinite;
}

.xmas-stream {
  position: absolute;
  left: -1%;
  width: 102%;
  height: 300px;
  fill: none;
  stroke-linecap: round;
  pointer-events: none;
  filter: drop-shadow(0 4px 6px rgba(23, 19, 15, 0.04));
}

.stream-a {
  top: -55px;
  stroke: #f26a2e;
  stroke-width: 3.5;
  opacity: 0.3;
  animation: ribbon-drift 13s ease-in-out infinite;
}

.stream-b {
  bottom: -90px;
  stroke: #2f6b4f;
  stroke-width: 2.8;
  opacity: 0.23;
  animation: ribbon-drift 17s ease-in-out infinite reverse;
}

.stream-c {
  top: 38%;
  stroke: #c64b3c;
  stroke-width: 2.4;
  opacity: 0.19;
  animation: ribbon-drift 21s ease-in-out infinite;
}

@keyframes ribbon-drift {
  0%, 100% { transform: translateX(-10px) translateY(2px); }
  50% { transform: translateX(16px) translateY(-4px); }
}

@keyframes ribbon-sway {
  0%, 100% { rotate: -1.4deg; }
  50% { rotate: 1.4deg; }
}

@media (prefers-reduced-motion: reduce) {
  .xmas-spiral,
  .xmas-stream {
    animation: none;
  }
}

.spiral-a {
  top: -110px;
  left: -120px;
  width: 440px;
  stroke: #f26a2e;
  stroke-width: 2;
  transform: rotate(-14deg);
}

.spiral-b {
  right: -150px;
  bottom: -170px;
  width: 520px;
  stroke: #2f6b4f;
  stroke-width: 1.8;
  opacity: 0.2;
  animation-delay: -4s;
  transform: rotate(138deg);
}

.spiral-c {
  top: 30%;
  right: 34%;
  width: 260px;
  stroke: #c64b3c;
  stroke-width: 1.6;
  opacity: 0.16;
  animation-delay: -8s;
  transform: rotate(42deg);
}

.xmas-confetti {
  position: absolute;
  border-radius: 1px;
  opacity: 0.55;
  transform: rotate(45deg);
  animation: xmas-twinkle 4.8s ease-in-out infinite;
}

.xmas-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding-bottom: 2px;
  border-bottom: 1px solid rgba(47, 107, 79, 0.35);
  color: #2f6b4f;
  font-size: 11.5px;
  font-weight: 800;
  text-decoration: none;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.xmas-link:hover {
  color: #f26a2e;
  border-color: #f26a2e;
}

.ticket-seal {
  position: absolute;
  top: -18px;
  right: 18px;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 62px;
  height: 62px;
  border: 1px solid rgba(255, 249, 235, 0.65);
  border-radius: 999px;
  background: linear-gradient(145deg, #ffb192, #f26a2e);
  color: #13251d;
  text-align: center;
  line-height: 1;
  transform: rotate(9deg);
  box-shadow: 0 8px 18px rgba(23, 19, 15, 0.2);
}

.ticket-seal strong {
  display: block;
  font-family: Georgia, serif;
  font-size: 23px;
  font-weight: 700;
  letter-spacing: -0.04em;
}

.ticket-seal small {
  display: block;
  margin-top: 2px;
  font-size: 7.5px;
  font-weight: 900;
  letter-spacing: 0.16em;
}

@keyframes xmas-float {
  0%, 100% { translate: 0 0; }
  50% { translate: 0 -12px; }
}

@keyframes xmas-twinkle {
  0%, 100% { opacity: 0.25; scale: 0.85; }
  50% { opacity: 0.7; scale: 1.15; }
}

@media (max-width: 639px) {
  .spiral-a {
    left: -190px;
    top: -70px;
    width: 340px;
  }

  .spiral-b {
    right: -220px;
    bottom: -120px;
    width: 400px;
  }

  .spiral-c {
    display: none;
  }

  .ticket-seal {
    top: -14px;
    right: 12px;
    width: 52px;
    height: 52px;
  }

  .ticket-seal strong {
    font-size: 19px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .xmas-spiral,
  .xmas-confetti {
    animation: none;
  }
}

@media (min-width: 960px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.92fr);
    align-items: center;
    gap: 56px;
    padding: 24px 20px 32px;
  }
}

.tabs {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  scrollbar-width: none;
  margin-bottom: 18px;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tab {
  position: relative;
  flex: none;
  padding: 10px 14px 12px;
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}

.tab.on {
  color: var(--ink);
}

.tab-line {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 4px;
  height: 2px;
  border-radius: 999px;
  background: var(--accent);
  transform-origin: left center;
  transform: scaleX(0);
}

.tab-line.running {
  animation: fill 6.5s linear forwards;
}

@keyframes fill {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

/* Reserved space: the headline is two lines, the sub is three. */
.panel {
  min-height: 236px;
  min-width: 0;
}

@media (min-width: 960px) {
  .panel {
    min-height: 262px;
  }
}

.swap {
  animation: rise 0.35s ease-out;
}

@keyframes rise {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.eyebrow {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0 0 12px;
  font-size: 15px;
  line-height: 1.45;
  font-weight: 650;
  color: var(--muted);
  max-width: 46ch;
}

.eyebrow-dot {
  flex: none;
  width: 7px;
  height: 7px;
  margin-top: 8px;
  border-radius: 999px;
  background: var(--accent);
}

.headline {
  margin: 0;
  overflow-wrap: anywhere;
  font-size: clamp(34px, 6vw, 58px);
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 0.98;
  color: var(--ink);
}

.headline .line {
  display: block;
}

/* The second half of the original headline carried the accent. */
.headline .highlight {
  color: var(--accent);
}

.sub {
  margin: 14px 0 0;
  font-size: 17px;
  line-height: 1.5;
  color: var(--muted);
  max-width: 46ch;
  min-height: 52px;
}

.field {
  position: relative;
  display: flex;
  min-width: 0;
  max-width: 100%;
  gap: 8px;
  margin-top: 18px;
  padding: 6px 6px 6px 16px;
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--card);
  max-width: 560px;
}

.field:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(242, 106, 46, 0.16);
}

.field-input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--ink);
  font-size: 16px;
  padding: 12px 0;
  outline: none;
}

/* The field draws its own ring on focus-within; a second outline on the input reads as a double box. */
.field-input:focus-visible {
  outline: none;
}

.field-input::placeholder {
  color: var(--muted);
}

.field-go {
  flex: 0 1 auto;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 12px 18px;
  border: 0;
  border-radius: 12px;
  background: var(--accent);
  color: #fff;
  font-size: 15px;
  font-weight: 750;
  cursor: pointer;
  text-decoration: none;
  white-space: nowrap;
}

.field-go.solo {
  margin-top: 18px;
}

.field-go:active {
  transform: scale(0.99);
}

.hint {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 12px 0 0;
  font-size: 14.5px;
  color: var(--muted);
  min-height: 22px;
}

.hint-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #16a34a;
}

.controls {
  margin-top: 10px;
}

.play-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--muted);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
}

.play-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.play-btn .icon {
  font-size: 10px;
  letter-spacing: 1px;
}

/* Ticket: the top and its text flip together, so one is never light on light. */
.ticket-wrap {
  display: flex;
  justify-content: center;
  min-width: 0;
}

.ticket {
  position: relative;
  width: 100%;
  max-width: 380px;
  transform: rotate(-2deg);
  border-radius: 20px;
  box-shadow: 0 26px 60px rgba(23, 19, 15, 0.22);
  --ticket-top-bg: #17130f;
  --ticket-top-ink: #f5f1ea;
}

:global(html.dark) .ticket {
  --ticket-top-bg: #f5f1ea;
  --ticket-top-ink: #17130f;
}

.ticket-top {
  background: var(--ticket-top-bg);
  color: var(--ticket-top-ink);
  padding: 22px;
  border-radius: 20px 20px 0 0;
  min-height: 196px;
}

.ticket-status {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: #4ade80;
}

:global(html.dark) .ticket-status {
  color: #15803d;
}

.ticket-item {
  margin: 8px 0 0;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--ticket-top-ink);
}

.ticket-vendor {
  margin: 2px 0 0;
  font-size: 14.5px;
  opacity: 0.62;
  color: var(--ticket-top-ink);
}

.progress {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  margin-top: 18px;
}

.prog {
  height: 3px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ticket-top-ink) 22%, transparent);
}

.prog.done {
  background: var(--accent);
}

.progress-labels {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  margin-top: 8px;
  font-size: 11px;
  opacity: 0.55;
}

.ticket-stub {
  position: relative;
  background: var(--accent);
  color: #fff;
  padding: 22px 22px 24px;
  border-radius: 0 0 20px 20px;
  min-height: 168px;
}

.stub-label {
  margin: 0;
  font-size: 13px;
  font-weight: 650;
  opacity: 0.92;
}

.stub-value {
  margin: 8px 0 14px;
  font-size: clamp(30px, 5vw, 40px);
  font-weight: 800;
  letter-spacing: 0.12em;
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
}

.perforation {
  border-top: 2px dashed rgba(0, 0, 0, 0.28);
}

.stub-note {
  margin: 12px 0 0;
  font-size: 13px;
  opacity: 0.92;
}

/* Notches are the page colour, not black, so they read as cut-outs in both modes. */
.notch {
  position: absolute;
  top: 196px;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: var(--bg);
  margin-top: -11px;
}

.notch.left { left: -11px; }
.notch.right { right: -11px; }

@media (max-width: 959px) {
  .ticket {
    transform: none;
    max-width: 100%;
  }
}

/* Sections */
.open,
.how,
.bento,
.closer {
  max-width: 1120px;
  margin: 0 auto;
  padding: 56px 20px 0;
}

.sec-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.sec-title-wrap {
  min-width: 0;
}

.xmas-edition {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  margin-bottom: 12px;
  padding: 5px 10px;
  border: 1px solid #d8c49a;
  border-radius: 999px;
  background: linear-gradient(90deg, #fbf3df, #eef6f0);
  color: #2f6b4f;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-decoration: none;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.xmas-edition:hover {
  border-color: #f26a2e;
  transform: translateY(-1px);
}

/* Black Friday banner: spans the hero above the copy so nobody can miss the drop. */
.bf-hero-banner {
  position: relative;
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 14px;
  overflow: hidden;
  margin-bottom: 0;
  padding: 12px 16px;
  border-radius: 14px;
  background: #f26a2e;
  color: #1a0d03;
  text-decoration: none;
  box-shadow:
    0 20px 44px rgba(0, 0, 0, 0.3),
    inset 0 0 0 1px rgba(255, 255, 255, 0.24);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.bf-hero-banner:hover {
  transform: translateY(-2px);
  box-shadow:
    0 24px 52px rgba(0, 0, 0, 0.34),
    inset 0 0 0 1px rgba(255, 255, 255, 0.34);
}

.bf-hero-banner-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  padding: 6px 10px;
  border-radius: 999px;
  background: #1a0d03;
  color: #fff;
  font-size: 9.5px;
  font-weight: 900;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  white-space: nowrap;
}

.bf-hero-banner-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #f26a2e;
  box-shadow: 0 0 0 3px rgba(26, 13, 3, 0.16);
}

/* Continuous ticker: the offers never stop moving; the tag and CTA stay put. */
.bf-ticker {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 7%, #000 93%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0, #000 7%, #000 93%, transparent 100%);
}

.bf-ticker-track {
  display: flex;
  width: max-content;
  animation: bf-ticker-scroll 40s linear infinite;
  will-change: transform;
}

.bf-ticker-item {
  display: inline-flex;
  align-items: center;
  gap: 16px;
  padding-right: 38px;
  color: #1a0d03;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

.bf-ticker-sep {
  color: rgba(26, 13, 3, 0.42);
  font-size: 16px;
  font-weight: 700;
}

@keyframes bf-ticker-scroll {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

.bf-hero-banner-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  flex: none;
  padding: 9px 12px;
  border-radius: 9px;
  background: #1a0d03;
  color: #fff;
  font-size: 10.5px;
  font-weight: 900;
  white-space: nowrap;
}

.bf-hero-countdown {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  flex: none;
  padding: 6px 9px;
  border-radius: 9px;
  border: 1px solid rgba(26, 13, 3, 0.18);
  background: rgba(255, 247, 242, 0.34);
  color: #1a0d03;
  white-space: nowrap;
}

.bf-countdown-label {
  font-size: 8px;
  font-weight: 900;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  opacity: 0.72;
}

.bf-countdown-clock {
  display: inline-flex;
  align-items: baseline;
  gap: 1px;
  font-variant-numeric: tabular-nums;
  font-size: 12px;
  font-weight: 900;
  line-height: 1;
}

.bf-countdown-clock b { font-size: 13px; }
.bf-countdown-clock i {
  margin-right: 3px;
  font-size: 7px;
  font-style: normal;
  font-weight: 800;
  opacity: 0.6;
}

@media (max-width: 720px) {
  .bf-hero-banner {
    display: grid;
    grid-template-columns: 1fr;
    gap: 10px;
    padding: 12px;
    margin-bottom: 10px;
  }

  .bf-hero-banner-tag {
    justify-self: start;
  }

  .bf-ticker {
    width: 100%;
  }

  .bf-hero-countdown {
    justify-self: start;
  }

  .bf-ticker-item {
    padding-right: 26px;
    font-size: 12px;
  }

  .bf-ticker-item .bf-ticker-sep {
    font-size: 14px;
  }

  .bf-hero-banner-cta {
    grid-column: 1;
    width: 100%;
    padding: 8px 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bf-ticker-track {
    animation: none;
  }
}

.xmas-edition-icon {
  font-size: 13px;
  line-height: 1;
}

.xmas-edition-sep {
  color: #f26a2e;
}

.xmas-kicker {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 7px;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: #f26a2e;
}

.xmas-kicker::before {
  content: '';
  width: 20px;
  height: 1px;
  flex: none;
  background: linear-gradient(90deg, transparent, #f26a2e, #f26a2e, transparent);
  background-size: 200% 100%;
  animation: ribbon-shimmer 5s linear infinite;
}

@keyframes ribbon-shimmer {
  to { background-position: -200% 0; }
}

.bento-kicker {
  max-width: 1120px;
  margin: 0 auto 12px;
  padding: 0 20px;
}

.closer-kicker {
  max-width: 1120px;
  margin: 40px auto -28px;
  padding: 0 20px;
}

.is-christmas .closer h2::after {
  background: rgba(255, 255, 255, 0.72);
}

.is-christmas .open .sec-head h2::after,
.is-christmas .new-arrivals .sec-head h2::after,
.is-christmas .how h2::after,
.is-christmas .closer h2::after {
  content: '';
  display: block;
  width: 54px;
  height: 2px;
  margin-top: 8px;
  border-radius: 999px;
  background: linear-gradient(90deg, #f26a2e, #f26a2e);
}

.is-christmas .closer h2::after {
  margin-left: auto;
  margin-right: auto;
}

.is-christmas .tile {
  position: relative;
  overflow: hidden;
}

.is-christmas .tile::after {
  content: '';
  position: absolute;
  top: 0;
  left: 22px;
  width: 44px;
  height: 4px;
  border-radius: 0 0 4px 4px;
  background: linear-gradient(90deg, #f26a2e, #f26a2e);
  opacity: 0.8;
  pointer-events: none;
}

/* Section labels, not headlines: 'Open right now' sits above a rail of cards, and at 22-30px it competed with them. */
.sec-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 750;
  letter-spacing: -0.01em;
}

@media (min-width: 640px) {
  .sec-head h2 {
    font-size: 18px;
  }
}

.how h2 {
  margin: 0;
  font-size: clamp(22px, 3.4vw, 30px);
  font-weight: 800;
  letter-spacing: -0.03em;
}

.sec-link {
  color: var(--accent);
  font-size: 14.5px;
  font-weight: 750;
  text-decoration: none;
}

.grid {
  display: grid;
  gap: 14px;
  grid-template-columns: 1fr;
}

@media (min-width: 700px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.store {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--surface);
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.store:hover {
  border-color: var(--accent);
  transform: translateY(-1px);
}

/* The media is a fixed box that clips. Nothing inside it can spill onto the name. */
.store-media {
  position: relative;
  flex: none;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--page);
}

.store-media.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
}

.store-img {
  display: block;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
}

.store-img.cover {
  object-fit: cover;
}

.store-img.contain {
  object-fit: contain;
}

.store-img.dim {
  filter: grayscale(0.6);
  opacity: 0.55;
}

.pill {
  position: absolute;
  left: 10px;
  bottom: 10px;
  padding: 4px 10px;
  border-radius: 8px;
  background: #fff;
  color: #141110;
  font-size: 12.5px;
  font-weight: 750;
  box-shadow: 0 2px 8px rgba(23, 19, 15, 0.12);
}

.pill.closed {
  background: var(--surface);
  color: var(--ink);
  border: 1px solid var(--line);
}

/* Body fills whatever height the tallest card in the row needs. */
.store-body {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
  padding: 13px 14px 14px;
  min-width: 0;
}

.store-name {
  margin: 0;
  font-size: 15.5px;
  font-weight: 750;
  line-height: 1.25;
  color: var(--ink);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.store-meta {
  margin: 0;
  font-size: 13.5px;
  color: var(--mute);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.store-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}

.store-time {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13.5px;
  font-weight: 650;
  color: var(--mute);
}

.store-time.closed {
  color: var(--mute);
}

.rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13.5px;
  font-weight: 750;
  color: var(--ink);
}

.rating svg {
  color: #d97706;
  fill: #d97706;
}

.rating-count {
  color: var(--mute);
  font-weight: 650;
}

.new {
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--orsoft);
  color: #b3400b;
  font-size: 12.5px;
  font-weight: 750;
}

.skel {
  height: 220px;
  border-radius: 16px;
  background: var(--surface);
  border: 1px solid var(--line);
  animation: pulse 1.5s ease-in-out infinite;
}

/* How it works */
.steps {
  list-style: none;
  display: grid;
  gap: 20px;
  margin: 18px 0 0;
  padding: 0;
  grid-template-columns: 1fr;
}

@media (min-width: 760px) {
  .steps {
    grid-template-columns: repeat(3, 1fr);
  }
}

.step {
  position: relative;
  padding-top: 54px;
}

@media (min-width: 760px) {
  .step:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 22px;
    left: 46px;
    right: 0;
    border-top: 2px dotted var(--line);
  }
}

.num {
  position: absolute;
  top: 0;
  left: 0;
  width: 42px;
  height: 42px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: var(--surface);
  border: 1px solid var(--line);
  font-size: 16px;
  font-weight: 800;
}

.step-title {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.step-body {
  margin: 6px 0 0;
  font-size: 15px;
  color: var(--muted);
  line-height: 1.5;
  max-width: 40ch;
}

/* Bento */
.bento {
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr;
}

@media (min-width: 860px) {
  .bento {
    grid-template-columns: repeat(3, 1fr);
    grid-template-areas:
      'errand meals meals'
      'errand swap swap';
  }

  .tile-errand {
    grid-area: errand;
  }

  .tile-meals {
    grid-area: meals;
  }

  .tile-swap {
    grid-area: swap;
  }
}

.tile {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 22px;
  border-radius: 18px;
  border: 1px solid var(--line);
  background: var(--surface);
  text-decoration: none;
  color: inherit;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.tile:hover {
  transform: translateY(-1px);
  border-color: var(--accent);
}

.tile-tag {
  margin: 0;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--muted);
}

.tile-title {
  margin: 0;
  font-size: clamp(19px, 2.6vw, 24px);
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

.tile-body {
  margin: 0;
  font-size: 15px;
  color: var(--muted);
  line-height: 1.5;
}

.tile-list {
  margin: 4px 0 0;
  padding-left: 18px;
  color: var(--muted);
  font-size: 14.5px;
  line-height: 1.6;
}

.tile-cta {
  margin-top: auto;
  padding-top: 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 750;
  color: var(--accent);
}

.tile-errand {
  background: var(--dark);
  border-color: var(--dark);
  color: #fff;
}

.tile-errand .tile-tag,
.tile-errand .tile-body,
.tile-errand .tile-list {
  color: rgba(255, 255, 255, 0.7);
}

.sched {
  margin-top: 6px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: var(--page);
  padding: 14px;
}

.sched-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--muted);
}

.sched-check {
  color: #16a34a;
}

.sched-item {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}

.sched-item p {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
}

.sched-item span {
  font-size: 13.5px;
  color: var(--muted);
}

/* Closing banner: a card with a small gutter from the screen edges, not a full-width band. */
.closer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  max-width: 1080px;
  /* 16px each side on a phone, centred with room to breathe on a wide screen. */
  margin: 40px 16px 44px;
  padding: 24px;
  border-radius: 18px;
  background: var(--accent);
  color: #fff;
}

@media (min-width: 720px) {
  .closer {
    margin: 44px auto;
    padding: 28px;
  }
}

.closer h2 {
  margin: 0;
  font-size: clamp(24px, 4vw, 34px);
  font-weight: 800;
  letter-spacing: -0.035em;
}

.closer-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 14px 22px;
  border-radius: 13px;
  background: var(--dark);
  color: #fff;
  font-size: 15px;
  font-weight: 750;
  text-decoration: none;
}


.landing :where(a, button, input):focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
  border-radius: 10px;
}

@media (prefers-reduced-motion: reduce) {
  .landing * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }

  .ticket {
    transform: none;
  }
}

.icon-toggle {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.icon-toggle:hover {
  border-color: var(--accent);
  color: var(--accent);
}

/* Breathing room between the two shelves. They read as one block when the rail's last card touches the next heading. */
.new-arrivals {
  margin-top: 26px;
}

@media (min-width: 640px) {
  .new-arrivals {
    margin-top: 32px;
  }
}

.closed-box {
  margin-top: 16px;
  border: 1px dashed var(--line);
  border-radius: 14px;
  padding: 14px 16px;
}

.closed-toggle {
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 14.5px;
  font-weight: 650;
  cursor: pointer;
  padding: 0;
  text-align: left;
}

.closed-toggle:hover {
  color: var(--accent);
}

.closed-toggle.quiet {
  color: var(--accent);
  font-weight: 750;
}

.closed-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.closed-title {
  margin: 0;
  font-size: 15px;
  font-weight: 750;
  color: var(--ink);
}


.sec-tools {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rail-btn {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}

.rail-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

/* Draggable rail: works with a trackpad, a mouse wheel and the arrow buttons. */
.rail {
  display: flex;
  align-items: stretch;
  gap: 14px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  padding-bottom: 6px;
  max-width: 100%;
  scrollbar-width: none;
}

.rail::-webkit-scrollbar {
  display: none;
}

.rail > * {
  scroll-snap-align: start;
  flex: 0 0 min(240px, 76vw);
}

@media (min-width: 900px) {
  .rail > * {
    flex: 0 0 320px;
  }
}

.closed-store .store-img.dim {
  filter: grayscale(0.7);
  opacity: 0.62;
}

.pill.closed {
  background: var(--surface);
  color: var(--ink);
  border: 1px solid var(--line);
}

.sec-tools .sec-link {
  margin-left: 6px;
}

/* The three ways in, right under the field. */
.modes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.mode {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 14px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  font-size: 14.5px;
  font-weight: 700;
  text-decoration: none;
}

.mode:hover {
  border-color: var(--accent);
  color: var(--accent);
}

/* Suggestions: a panel under the field, above the chips. */
.sug {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 8px);
  z-index: 40;
  overflow: hidden;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: var(--surface);
  box-shadow: 0 20px 44px rgba(23, 19, 15, 0.14);
}

.sug-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  text-decoration: none;
  color: var(--ink);
  border-bottom: 1px solid var(--line);
}

.sug-item:hover {
  background: var(--orsoft);
}

.sug-logo {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  overflow: hidden;
  flex: none;
  background: var(--page);
  display: grid;
  place-items: center;
}

.sug-logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sug-logo-fallback {
  font-size: 13px;
  font-weight: 800;
  color: #f26a2e;
  text-transform: uppercase;
}

.sug-dot.is-open {
  color: #15803d;
  font-weight: 700;
}

.sug-dot.is-closed {
  color: #6b7280;
  font-weight: 600;
}

.sug-state {
  padding: 14px 12px;
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  border-bottom: 1px solid var(--line);
}

.xmas-sug {
  z-index: 60;
  text-align: left;
  background: #ffffff;
  color: #17130f;
  border-color: rgba(23, 19, 15, 0.12);
  box-shadow: 0 22px 48px rgba(6, 31, 24, 0.35);
}

.sug-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.sug-name {
  font-size: 15px;
  font-weight: 750;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sug-meta {
  font-size: 13px;
  color: var(--mute);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sug-all {
  display: block;
  padding: 12px;
  text-align: center;
  font-size: 14px;
  font-weight: 750;
  color: var(--accent);
  text-decoration: none;
}

.sug-all:hover {
  background: var(--orsoft);
}

/* One ring only: the field draws it, the input never does. */
.field-input,
.field-input:focus,
.field-input:focus-visible,
.field-input:focus-within {
  outline: none !important;
  box-shadow: none !important;
  border: 0 !important;
  -webkit-appearance: none;
  appearance: none;
}
</style>

<style scoped>
/* ── "Open right now" rail, tightened ─────────────────────────────────────────
   The cards were 240px wide with a 4:3 photo, a two-line name, a category line and a bordered footer — roughly 300px tall for four
   short facts, so one card filled most of a phone's width and the row felt like a list. Narrower cards, a square photo and one
   compact footer line show three stores at a glance without lying about any of them.
   --------------------------------------------------------------------------- */
.rail > * {
  flex: 0 0 min(164px, 44vw);
}

/* Wider cards once there is a pointer and room: 164px on a phone is readable, on a 1440px screen it is a stamp. */
@media (min-width: 640px) {
  .rail > * {
    flex: 0 0 200px;
  }
}

@media (min-width: 1024px) {
  .rail > * {
    flex: 0 0 224px;
  }
}

@media (min-width: 1440px) {
  .rail > * {
    flex: 0 0 248px;
  }
}

.rail {
  gap: 10px;
}

.store {
  border: 0;
  border-radius: 14px;
  box-shadow: 0 1px 2px rgba(20, 17, 13, 0.06), 0 8px 22px -18px rgba(20, 17, 13, 0.4);
}

.store-media {
  aspect-ratio: 1 / 1;
}

.store-media.logo {
  padding: 14px;
}

.store-body {
  padding: 9px 11px 11px;
  gap: 2px;
}

.store-name {
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
  -webkit-line-clamp: 1;
}

.store-meta {
  font-size: 11px;
}

.store-foot {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 0;
  gap: 6px;
}

.store-time {
  font-size: 10.5px;
  gap: 3px;
}

.store-foot .rating,
.store-foot .new {
  font-size: 10.5px;
}

.pill {
  font-size: 9.5px;
  padding: 2px 7px;
}

/* Round, quiet arrows: they are navigation, not a feature. */
.rail-btn {
  width: 30px;
  height: 30px;
  border-radius: 999px;
  border: 0;
  background: #f3f1ee;
  color: #4a443e;
  font-size: 15px;
  line-height: 1;
}

.rail-btn:hover {
  background: #ebe7e2;
  color: var(--accent);
}

.sec-tools {
  gap: 6px;
}

.sec-head {
  margin-bottom: 10px;
}

@media (max-width: 639px) {
  .sec-head {
    align-items: flex-start;
    flex-direction: column;
    gap: 6px;
  }

  .sec-tools {
    width: 100%;
    justify-content: flex-end;
  }

  .sec-tools .sec-link {
    margin-left: auto;
    font-size: 13px;
    white-space: nowrap;
  }

  .xmas-kicker {
    font-size: 9px;
    letter-spacing: 0.11em;
  }
}

.campus-ribbon { display: none; }
.campus-ribbon-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.campus-ribbon-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
.campus-ribbon-icon { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 9px; background: rgba(242,106,46,.18); color: #f6a17e; flex: none; }
.campus-ribbon-kicker { margin: 0; font-size: 8px; font-weight: 900; letter-spacing: .14em; text-transform: uppercase; color: rgba(255,255,255,.45); }
.campus-ribbon-button { display: inline-flex; align-items: center; gap: 5px; border: 0; background: transparent; color: #fff; font-size: 12px; font-weight: 800; padding: 0; cursor: pointer; }
.campus-ribbon-button:hover { color: #f6a17e; }
.campus-ribbon-name { max-width: 340px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: rgba(255,255,255,.4); font-size: 10px; font-weight: 600; }
.campus-ribbon-right { display: flex; align-items: center; gap: 9px; flex: none; }
.campus-ribbon-pill { border: 1px solid rgba(255,255,255,.12); border-radius: 999px; padding: 4px 8px; font-size: 8px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: rgba(255,255,255,.45); }
.campus-ribbon-switch { display: inline-flex; align-items: center; gap: 4px; border: 0; border-radius: 7px; background: #f26a2e; color: #fff; padding: 6px 9px; font-size: 9px; font-weight: 800; cursor: pointer; }
.campus-ribbon-switch:hover { background: #df5a20; }
@media (max-width: 640px) { .campus-ribbon { margin-top: 82px; padding: 8px 12px; } .campus-ribbon-name, .campus-ribbon-pill { display: none; } .campus-ribbon-inner { gap: 8px; } .campus-ribbon-right { gap: 4px; } .campus-ribbon-button { font-size: 11px; } }


/* ===== Editorial How it works / More than food ===== */
.hiw {
  max-width: 1240px;
  margin: 0 auto;
  padding: 72px 24px 0;
  background: transparent;
}
.hiw-top { display: grid; grid-template-columns: minmax(0, .82fr) minmax(0, 1.18fr); gap: 64px; align-items: start; }
.hiw-kicker { margin: 0 0 18px; color: #8c3f18; font-size: 9px; font-weight: 900; letter-spacing: .16em; text-transform: uppercase; }
.hiw-intro h2 { margin: 0; color: #14110e; font-size: clamp(70px, 9vw, 118px); font-weight: 900; line-height: .82; letter-spacing: -.08em; }
.hiw-intro em { display: block; color: #f26a2e; font-family: Georgia, "Times New Roman", serif; font-weight: 500; font-style: italic; letter-spacing: -.07em; }
.hiw-steps { list-style: none; margin: 3px 0 0; padding: 0; border-top: 1px solid #14110e; }
.hiw-step { display: grid; grid-template-columns: 50px 1fr; gap: 18px; padding: 17px 0 20px; border-bottom: 1px solid #c9c1b5; }
.hiw-num { color: #f26a2e; font-family: Georgia, "Times New Roman", serif; font-size: 38px; font-weight: 500; line-height: 1; padding-top: 1px; }
.hiw-step-body h3 { margin: 0; color: #14110e; font-size: 21px; font-weight: 900; letter-spacing: -.025em; }
.hiw-step-body > p { max-width: 50ch; margin: 4px 0 11px; color: #6c655c; font-size: 13px; line-height: 1.5; }
.hiw-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
.hiw-chip { display: inline-flex; align-items: center; gap: 4px; border-radius: 999px; padding: 6px 11px; font-size: 9.5px; font-weight: 800; line-height: 1; text-decoration: none; }
.hiw-chip.is-dark { background: #14110e; color: #fff; }
.hiw-chip.is-line { border: 1px solid #14110e; color: #14110e; }
.hiw-chip.is-warm { background: #fff0e5; color: #b34b18; font-size: 8px; }
.hiw-pin { display: flex; gap: 4px; }
.hiw-pin span { display: grid; place-items: center; width: 24px; height: 28px; border: 1px solid #14110e; border-radius: 6px; color: #14110e; font-size: 12px; font-weight: 800; background: #fffdf9; }
.hiw-pin span.is-last { border-color: #f26a2e; background: #f26a2e; color: #fff; }
.hiw-more-kicker { margin: 56px 0 18px; }
.hiw-cards { display: grid; gap: 16px; }
.hiw-card { display: grid; grid-template-columns: 1.02fr .98fr; align-items: center; gap: 34px; min-height: 390px; border-radius: 24px; padding: 56px 60px; text-decoration: none; overflow: hidden; transition: transform .18s ease, box-shadow .18s ease; }
.hiw-card:hover { transform: translateY(-2px); box-shadow: 0 18px 38px rgba(20,17,14,.1); }
.hiw-card-copy { min-width: 0; }
.hiw-tag { margin: 0 0 20px; font-size: 11px; font-weight: 700; letter-spacing: .01em; }
.hiw-card h3 { margin: 0; font-size: clamp(42px, 5.1vw, 64px); font-weight: 900; line-height: .92; letter-spacing: -.065em; }
.hiw-card h3 em { font-family: Georgia, "Times New Roman", serif; font-weight: 500; font-style: italic; letter-spacing: -.06em; }
.hiw-copy { max-width: 44ch; margin: 22px 0 24px; font-size: 16px; line-height: 1.55; }
.hiw-card-btn { display: inline-flex; align-items: center; gap: 7px; border-radius: 999px; padding: 14px 19px; font-size: 12px; font-weight: 800; }
.hiw-card-btn.is-salmon { background: #f69a73; color: #3e1b0d; }
.hiw-card-btn.is-dark { background: #14110e; color: #fff; }
.hiw-errand { background: #14110e; color: #fff; }
.hiw-errand .hiw-tag { color: #bdafa0; }
.hiw-errand h3 em { color: #f26a2e; }
.hiw-errand .hiw-copy { color: #d3c7bb; }
.hiw-errand { min-height: 416px; grid-template-columns: 1.02fr .98fr; gap: 30px; }
.hiw-errand .hiw-mock { margin-left: auto; }
.hiw-meals { min-height: 386px; grid-template-columns: 1.08fr .92fr; gap: 28px; }
.hiw-meals h3 { font-size: clamp(42px, 4.7vw, 57px); }
.hiw-swap { min-height: 426px; grid-template-columns: 1.1fr .9fr; gap: 28px; }
.hiw-mock { width: 100%; border-radius: 18px; padding: 26px; background: #231e19; border: 1px solid rgba(255,255,255,.16); box-shadow: 0 18px 34px rgba(0,0,0,.2); }
.hiw-mock-errand { color: #fff; }
.hiw-mock-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 12px; font-weight: 700; }
.hiw-fee { flex: none; border-radius: 999px; background: #f26a2e; color: #fff; padding: 6px 10px; font-size: 8px; letter-spacing: .04em; }
.hiw-price { display: flex; align-items: baseline; gap: 8px; margin-top: 20px; padding-bottom: 18px; border-bottom: 1px solid rgba(255,255,255,.16); }
.hiw-price strong { font-size: 42px; font-weight: 900; letter-spacing: -.055em; }
.hiw-price span { color: #cfc3b8; font-size: 11px; }
.hiw-rider { margin-top: 17px; width: fit-content; max-width: 95%; border-radius: 9px; background: #4b3b30; color: #fff; padding: 10px 12px; font-size: 11px; }
.hiw-chat { margin: 28px 0 0 auto; width: fit-content; border-radius: 9px; background: #f06f37; color: #fff; padding: 11px 13px; font-size: 11px; }
.hiw-meals { background: #f26a2e; color: #14110e; }
.hiw-meals .hiw-tag { color: #4e2110; }
.hiw-meals h3 em { color: #fff; }
.hiw-mock-meal { background: #fffdf9; border: 1px solid #f4b69e; color: #14110e; padding: 0 24px; }
.hiw-meal-head { display: flex; justify-content: space-between; gap: 8px; padding: 20px 0 15px; border-bottom: 1px solid #eee5dc; color: #6f655d; font-size: 12px; font-weight: 700; }
.hiw-meal-head span:last-child { color: #18854b; }
.hiw-meal-row { padding: 15px 0; border-bottom: 1px solid #eee5dc; }
.hiw-meal-row:last-child { border: 0; padding-bottom: 2px; }
.hiw-meal-row strong { display: block; font-size: 17px; font-weight: 800; }
.hiw-meal-row span { display: block; margin-top: 3px; color: #6f655d; font-size: 10px; }
.hiw-swap { background: #f8eee4; color: #14110e; }
.hiw-swap .hiw-tag { color: #795d4a; }
.hiw-swap h3 em { color: #f26a2e; }
.hiw-swap .hiw-copy { color: #6f655d; }
.hiw-mock-swap { background: transparent; border: 0; padding: 0; box-shadow: none; display: grid; gap: 15px; }
.hiw-swap-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 61px; border: 1px solid #e8dcd0; border-radius: 13px; background: #fffdf9; padding: 14px 18px; color: #14110e; font-size: 18px; font-weight: 800; box-shadow: 0 5px 12px rgba(96,60,30,.04); }
.hiw-swap-row b { display: inline-flex; align-items: center; border-radius: 999px; padding: 8px 13px; font-size: 10px; font-weight: 800; }
.hiw-swap-row b.is-cash { background: #14110e; color: #fff; }
.hiw-swap-row b.is-swap { background: #f26a2e; color: #fff; }
.hiw-swap-row b.is-escrow { color: #18854b; background: transparent; padding-right: 0; }
.hiw-closer { margin: 50px 0 0; padding-bottom: 64px; }
.hiw-closer .hiw-kicker { margin-bottom: 14px; }
.hiw-cta-bar { display: flex; align-items: center; justify-content: space-between; gap: 20px; border-radius: 16px; background: #f26a2e; padding: 24px 28px; }
.hiw-cta-bar h2 { margin: 0; color: #fff; font-size: clamp(26px, 3.7vw, 43px); font-weight: 900; line-height: 1; letter-spacing: -.055em; }
.hiw-cta-btn { display: inline-flex; align-items: center; gap: 7px; flex: none; border-radius: 11px; background: #14110e; color: #fff; padding: 12px 16px; font-size: 11px; font-weight: 800; text-decoration: none; }
.hiw-cta-btn:hover { background: #2a241f; }

@media (max-width: 850px) {
  .hiw { padding: 48px 16px 0; }
  .hiw-top { grid-template-columns: 1fr; gap: 28px; }
  .hiw-intro h2 { font-size: 78px; }
  .hiw-card { grid-template-columns: 1fr; gap: 24px; padding: 30px 24px; min-height: 0; }
  .hiw-card h3 { font-size: 42px; }
  .hiw-copy { font-size: 13px; }
  .hiw-mock { padding: 18px; }
  .hiw-swap-row { min-height: 54px; padding: 12px 14px; font-size: 15px; }
  .hiw-mock { max-width: 100%; }
  .hiw-more-kicker { margin-top: 42px; }
  .hiw-cta-bar { align-items: flex-start; flex-direction: column; }
  .hiw-closer { padding-bottom: 48px; }
}
@media (max-width: 520px) {
  .hiw-intro h2 { font-size: 68px; }
  .hiw-step { grid-template-columns: 36px 1fr; gap: 10px; }
  .hiw-num { font-size: 29px; }
  .hiw-card { border-radius: 19px; padding: 25px 20px; }
  .hiw-card h3 { font-size: 36px; }
  .hiw-price strong { font-size: 34px; }
  .hiw-meal-row strong { font-size: 14px; }
  .hiw-cta-bar { padding: 20px; border-radius: 13px; }
}



/* ===== Open right now / Closed now editorial grid ===== */
.orec { max-width: 1120px; margin: 0 auto; padding: 56px 24px 0; background: transparent; }
.orec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; }
.orec-head-actions { display: flex; align-items: center; gap: 12px; flex: none; }
.orec-kicker { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 16px; border-radius: 999px; background: #14110e; color: #fff; padding: 7px 12px; font-size: 7.5px; font-weight: 900; letter-spacing: .13em; text-transform: uppercase; }
.orec-live-dot { width: 6px; height: 6px; border-radius: 999px; background: #2fd174; box-shadow: 0 0 0 3px rgba(47,209,116,.12); }
.orec-head h2 { margin: 0; color: #14110e; font-size: clamp(62px, 7.8vw, 94px); font-weight: 900; line-height: .83; letter-spacing: -.075em; }
.orec-head h2 em { color: #f26a2e; font-family: Georgia, "Times New Roman", serif; font-weight: 500; font-style: italic; letter-spacing: -.075em; }
.orec-count { display: none; color: #5f574e; font-size: 10px; font-weight: 700; }
.orec-all { display: inline-flex; align-items: center; gap: 7px; flex: none; border-radius: 999px; background: #14110e; color: #fff; padding: 11px 16px; font-size: 10px; font-weight: 800; text-decoration: none; }
.orec-all:hover { background: #2a241f; }
.orec-filters { display: flex; flex-wrap: wrap; gap: 6px; margin: 18px 0 17px; }
.orec-filter { border: 1px solid #cfc7bb; border-radius: 999px; background: transparent; color: #14110e; padding: 7px 15px; font: inherit; font-size: 9.5px; font-weight: 800; cursor: pointer; }
.orec-filter:hover { border-color: #14110e; }
.orec-filter.is-active { background: #14110e; border-color: #14110e; color: #fff; }

.orec-grid { display: grid; grid-template-columns: 1.38fr 1fr; gap: 12px; }
.orec-hero { position: relative; display: block; min-height: 488px; overflow: hidden; border-radius: 22px; background: #14110e; color: #fff; text-decoration: none; }
.orec-hero-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.orec-hero-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.08) 10%, rgba(0,0,0,.08) 38%, rgba(0,0,0,.82) 100%); }
.orec-badges { position: absolute; top: 15px; left: 15px; display: flex; gap: 6px; }
.orec-badge { display: inline-flex; align-items: center; border-radius: 999px; background: #fff; color: #14110e; padding: 5px 10px; font-size: 8px; font-weight: 800; line-height: 1; }
.orec-badge.is-orange { background: #f26a2e; color: #fff; }
.orec-hero-copy { position: absolute; left: 21px; right: 75px; bottom: 21px; }
.orec-name { margin: 0; font-size: 21px; font-weight: 900; line-height: 1.02; letter-spacing: -.035em; }
.orec-hero .orec-name { font-size: clamp(30px, 3.3vw, 40px); }
.orec-meta { display: flex; align-items: center; gap: 3px; margin: 5px 0 0; color: #746b62; font-size: 9px; font-weight: 600; }
.orec-hero .orec-meta { color: rgba(255,255,255,.75); font-size: 10px; }
.orec-round-arrow { position: absolute; right: 19px; bottom: 19px; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 999px; background: #f26a2e; color: #14110e; }
.orec-side { display: grid; grid-template-rows: 1fr 1fr; gap: 12px; }
.orec-feature { display: grid; grid-template-columns: .95fr 1.05fr; overflow: hidden; min-height: 238px; border: 1px solid #e4dbd0; border-radius: 19px; background: #fffdf9; color: #14110e; text-decoration: none; }
.orec-feature-media { min-height: 100%; background: #f1e8dd; }
.orec-feature-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
.orec-feature-copy { display: flex; flex-direction: column; padding: 19px 17px 15px; }
.orec-feature-top { display: flex; align-items: center; gap: 8px; }
.orec-time { display: inline-flex; align-items: center; gap: 3px; color: #5e564d; font-size: 8px; font-weight: 700; }
.orec-feature .orec-name { margin-top: 22px; font-size: 25px; }
.orec-feature .orec-meta { color: #8a7e73; }
.orec-order-now { display: inline-flex; align-items: center; gap: 4px; margin-top: auto; color: #b34b18; font-size: 9px; font-weight: 800; }
.orec-side-bottom { display: grid; grid-template-columns: .86fr 1.14fr; gap: 12px; }
.orec-small { overflow: hidden; border: 1px solid #e4dbd0; border-radius: 19px; background: #fffdf9; padding: 9px 9px 12px; color: #14110e; text-decoration: none; }
.orec-small-media { position: relative; height: 116px; overflow: hidden; border-radius: 12px; background: #f1e8dd; }
.orec-small-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
.orec-small-media .orec-badge { position: absolute; top: 7px; left: 7px; }
.orec-mini-time { position: absolute; left: 7px; bottom: 7px; border-radius: 999px; background: #14110e; color: #fff; padding: 4px 7px; font-size: 7px; font-weight: 800; }
.orec-small > .orec-name { padding: 0 3px; margin-top: 9px; font-size: 16px; }
.orec-small > .orec-meta { padding: 0 3px; color: #8a7e73; }
.orec-more { display: flex; flex-direction: column; justify-content: space-between; min-height: 100%; border-radius: 19px; background: #f26a2e; padding: 19px 17px; color: #14110e; text-decoration: none; }
.orec-more p { margin: 0; font-size: clamp(24px, 2.7vw, 31px); font-weight: 900; line-height: .93; letter-spacing: -.05em; }
.orec-more em { font-family: Georgia, "Times New Roman", serif; font-weight: 500; font-style: italic; color: #fff; }
.orec-more span { display: inline-flex; align-items: center; gap: 4px; font-size: 9px; font-weight: 800; }
.orec-photo-fallback { display: grid; place-items: center; width: 100%; height: 100%; min-height: 120px; color: #927f6d; background: #f1e8dd; font-size: 9px; font-weight: 600; }
.orec-photo-fallback.is-dark { position: absolute; inset: 0; background: #2c2520; color: rgba(255,255,255,.35); }
.orec-hero.is-empty { border: 1px solid #e4dbd0; }
.orec-loading { display: grid; grid-template-columns: 1.38fr 1fr; gap: 12px; }
.orec-skel { min-height: 300px; border-radius: 22px; background: #e9e0d5; animation: pulse 1.5s ease-in-out infinite; }
.orec-skel:first-child { grid-row: span 2; min-height: 488px; }

.orec-closed { margin-top: 16px; border-radius: 24px; background: #14110e; color: #fff; padding: 28px 30px 31px; }
.orec-closed-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; }
.orec-closed-head h2 { margin: 0; font-size: clamp(36px, 4.2vw, 49px); font-weight: 900; line-height: .9; letter-spacing: -.055em; }
.orec-closed-head h2 em { color: #f26a2e; font-family: Georgia, "Times New Roman", serif; font-weight: 500; font-style: italic; }
.orec-closed-head p { margin: 8px 0 0; color: rgba(255,255,255,.67); font-size: 9px; }
.orec-hide { border: 0; background: transparent; color: #f26a2e; font: inherit; font-size: 10px; font-weight: 800; cursor: pointer; padding: 0; }
.orec-closed-groups { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0; margin-top: 26px; }
.orec-closed-group { min-width: 0; }
.orec-closed-group + .orec-closed-group { border-left: 1px solid rgba(255,255,255,.18); padding-left: 24px; }
.orec-open-time { display: flex; align-items: center; gap: 10px; margin: 0 0 12px; color: #f26a2e; font-family: Georgia, "Times New Roman", serif; font-size: 38px; font-weight: 500; font-style: italic; line-height: 1; }
.orec-time-dot { width: 7px; height: 7px; border-radius: 999px; background: #f26a2e; }
.orec-closed-list { display: grid; gap: 6px; }
.orec-closed-item { display: grid; grid-template-columns: 44px minmax(0, 1fr); align-items: center; gap: 9px; color: #fff; text-decoration: none; }
.orec-closed-item .orec-name { font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.orec-closed-item .orec-meta { color: rgba(255,255,255,.43); font-size: 8px; }
.orec-closed-photo { position: relative; display: grid; place-items: center; width: 44px; height: 36px; overflow: hidden; border-radius: 7px; background: #2c2520; color: rgba(255,255,255,.3); font-size: 6px; }
.orec-closed-photo img { width: 100%; height: 100%; object-fit: cover; }
.orec-mobile-open { display: none; }

/* The mobile closed state is a flat two-column grid, matching the phone reference. */
.orec-closed-mobile { display: none; }

@media (max-width: 850px) {
  .orec { padding: 46px 16px 0; }
  .orec-head h2 { font-size: 65px; }
  .orec-grid { grid-template-columns: 1fr; }
  .orec-hero { min-height: 390px; }
  .orec-side { grid-template-rows: auto auto; }
  .orec-feature { min-height: 170px; }
  .orec-closed { padding: 24px 20px; }
  .orec-closed-groups { display: none; }
  .orec-closed-mobile { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 12px; margin-top: 22px; }
}
@media (max-width: 600px) {
  .orec-head { display: block; }
  .orec-head h2 { font-size: 41px; letter-spacing: -.07em; white-space: nowrap; }
  .orec-head-actions { display: flex; align-items: center; justify-content: space-between; margin-top: 12px; }
  .orec-count { display: block; margin: 0; }
  .orec-filters { flex-wrap: nowrap; overflow-x: auto; margin-right: -16px; padding-right: 16px; scrollbar-width: none; }
  .orec-filters::-webkit-scrollbar { display: none; }
  .orec-filter { flex: none; padding: 6px 12px; font-size: 8.5px; }
  .orec-hero { min-height: 335px; border-radius: 17px; }
  .orec-hero .orec-name { font-size: 29px; }
  .orec-feature { border-radius: 16px; min-height: 158px; }
  .orec-feature .orec-name { font-size: 21px; margin-top: 15px; }
  .orec-small { border-radius: 16px; }
  .orec-small-media { height: 95px; }
  .orec-more { border-radius: 16px; }
  .orec-side-bottom { grid-template-columns: 1fr 1fr; }
  .orec-closed { margin-top: 12px; border-radius: 18px; }
  .orec-closed-head h2 { font-size: 36px; }
  .orec-mobile-item { min-width: 0; color: #fff; text-decoration: none; }
  .orec-mobile-photo { position: relative; height: 91px; overflow: hidden; border-radius: 11px; background: #2c2520; }
  .orec-mobile-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .orec-mobile-photo > span { display: grid; place-items: center; height: 100%; color: rgba(255,255,255,.3); font-size: 7px; }
  .orec-mobile-photo b { position: absolute; left: 6px; bottom: 6px; border-radius: 999px; background: #fff; color: #14110e; padding: 4px 6px; font-size: 6.5px; font-weight: 800; }
  .orec-mobile-item .orec-name { margin-top: 8px; font-size: 12px; }
  .orec-mobile-item .orec-meta { color: rgba(255,255,255,.45); font-size: 8px; }
}



/* ===== Proper empty state for the open-stores shelf ===== */
.orec-empty { position: relative; display: grid; grid-template-columns: .72fr 1.28fr; min-height: 350px; overflow: hidden; border-radius: 22px; background: #15100c; color: #fff; box-shadow: 0 18px 40px rgba(40,25,12,.12); }
.orec-empty-art { position: relative; display: grid; place-items: center; overflow: hidden; background: #f26a2e; color: #15100c; }
.orec-empty-art::before { content: ''; position: absolute; width: 270px; height: 270px; border-radius: 999px; border: 1px dashed rgba(21,16,12,.35); }
.orec-empty-art::after { content: ''; position: absolute; width: 190px; height: 190px; border-radius: 999px; border: 1px solid rgba(21,16,12,.2); }
.orec-empty-orbit { position: absolute; width: 380px; height: 380px; border-radius: 999px; border: 1px solid rgba(21,16,12,.14); }
.orec-empty-icon { position: relative; z-index: 2; display: grid; place-items: center; width: 95px; height: 95px; border-radius: 999px; background: #15100c; color: #f26a2e; box-shadow: 0 18px 35px rgba(0,0,0,.2); }
.orec-empty-icon svg { width: 43px; height: 43px; }
.orec-empty-clock { position: absolute; z-index: 3; bottom: 25px; left: 50%; display: inline-flex; align-items: center; gap: 5px; transform: translateX(-50%); border-radius: 999px; background: #fffdf9; padding: 7px 11px; color: #4e2d1d; font-size: 8px; font-weight: 900; white-space: nowrap; box-shadow: 0 8px 18px rgba(0,0,0,.13); }
.orec-empty-clock svg { width: 13px; height: 13px; color: #f26a2e; }
.orec-empty-copy { display: flex; flex-direction: column; justify-content: center; padding: 34px 38px; }
.orec-empty-kicker { margin: 0 0 9px; color: #f26a2e; font-size: 8px; font-weight: 900; letter-spacing: .16em; }
.orec-empty-copy h3 { max-width: 560px; margin: 0; font-size: clamp(28px, 3.6vw, 43px); line-height: .98; font-weight: 900; letter-spacing: -.055em; }
.orec-empty-copy > p:not(.orec-empty-kicker) { max-width: 520px; margin: 13px 0 0; color: #b9aca0; font-size: 11px; line-height: 1.6; }
.orec-empty-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 22px; }
.orec-empty-actions button, .orec-empty-actions a { display: inline-flex; align-items: center; gap: 7px; border-radius: 999px; padding: 10px 14px; font: inherit; font-size: 9px; font-weight: 900; text-decoration: none; cursor: pointer; }
.orec-empty-actions .is-orange { border: 0; background: #f26a2e; color: #fff; }
.orec-empty-actions .is-ghost { border: 1px solid rgba(255,255,255,.24); color: #fff; }
.orec-empty-next { display: inline-flex; align-items: baseline; gap: 7px; width: fit-content; margin-top: 21px; border-top: 1px solid rgba(255,255,255,.13); padding-top: 11px; }
.orec-empty-next span { color: #8e8175; font-size: 8px; font-weight: 800; text-transform: uppercase; letter-spacing: .08em; }
.orec-empty-next b { color: #f26a2e; font-family: Georgia, serif; font-size: 19px; font-style: italic; }
.orec-empty-next small { color: #9d9083; font-size: 8px; }
@media (max-width: 700px) {
  .orec-empty { grid-template-columns: 1fr; min-height: 0; border-radius: 18px; }
  .orec-empty-art { min-height: 175px; }
  .orec-empty-icon { width: 74px; height: 74px; }
  .orec-empty-icon svg { width: 33px; height: 33px; }
  .orec-empty-art::before { width: 200px; height: 200px; }
  .orec-empty-art::after { width: 140px; height: 140px; }
  .orec-empty-orbit { width: 280px; height: 280px; }
  .orec-empty-clock { bottom: 15px; }
  .orec-empty-copy { padding: 24px 20px 25px; }
  .orec-empty-copy h3 { font-size: 31px; }
  .orec-empty-copy > p:not(.orec-empty-kicker) { font-size: 12px; }
  .orec-empty-actions button, .orec-empty-actions a { font-size: 11px; padding: 11px 14px; }
}


/* ===== Discover on campus: Recommended / New / Trending ===== */
.disc { max-width: 1180px; margin: 0 auto; padding: 52px 24px 18px; }
.disc-top { margin-bottom: 24px; }
.disc-eyebrow { margin: 0 0 11px; color: #b55425; font-size: 8px; font-weight: 900; letter-spacing: .16em; }
.disc-tabs { display: flex; align-items: center; gap: 8px; overflow-x: auto; width: fit-content; max-width: 100%; padding-bottom: 2px; scrollbar-width: none; }
.disc-tabs::-webkit-scrollbar { display: none; }
.disc-tab { display: inline-flex; align-items: center; gap: 6px; flex: none; border: 1px solid #e4d9cc; border-radius: 999px; background: #fffdf9; padding: 10px 17px; color: #30271f; font: inherit; font-size: 12px; font-weight: 800; white-space: nowrap; cursor: pointer; transition: background .18s ease, color .18s ease, border-color .18s ease; }
.disc-tab:hover { border-color: #cbb9a7; }
.disc-tab.is-active { background: #15100c; border-color: #15100c; color: #fff; }
.disc-tab.is-new { background: #f26a2e; border-color: #f26a2e; color: #17110c; }
.disc-tab.is-new.is-active { background: #15100c; border-color: #15100c; color: #fff; }
.disc-tab-badge { border-radius: 999px; background: #15100c; padding: 3px 7px; color: #fff; font-size: 7px; font-weight: 900; letter-spacing: .02em; }
.disc-tab.is-new.is-active .disc-tab-badge { background: #f26a2e; color: #17110c; }
.disc-shelves { display: flex; flex-direction: column; gap: 26px; }
.disc-shelf { min-width: 0; }
.disc-shelf.is-new, .disc-shelf.is-dark { border-radius: 28px; padding: 28px 24px 22px; }
.disc-shelf.is-new { background: #fff3e9; }
.disc-shelf.is-dark { background: #15100c; color: #fff; }
.disc-panel-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; margin-bottom: 19px; }
.disc-panel-head-copy { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
.disc-panel-icon { display: grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: 12px; background: #f26a2e; color: #17110c; }
.disc-shelf.is-dark .disc-panel-icon { background: rgba(255,255,255,.06); color: #f26a2e; }
.disc-panel-head h2 { margin: 0; color: #15100c; font-size: clamp(30px, 3.5vw, 42px); line-height: .94; font-weight: 900; letter-spacing: -.065em; }
.disc-panel-head h2 em { margin-left: .1em; color: #f26a2e; font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-style: italic; letter-spacing: -.055em; }
.disc-shelf.is-dark .disc-panel-head h2 { color: #fff; }
.disc-panel-head p { margin: 8px 0 0; color: #7e6f60; font-size: 12px; font-weight: 600; line-height: 1.4; }
.disc-shelf.is-dark .disc-panel-head p { color: #b6a79a; }
.disc-see { display: inline-flex; align-items: center; gap: 5px; flex: none; color: #b95423; font-size: 11px; font-weight: 900; text-decoration: none; white-space: nowrap; }
.disc-shelf.is-dark .disc-see { color: #f26a2e; }
.disc-rail-wrap { position: relative; }
.disc-rail { display: flex; gap: 14px; overflow-x: auto; padding: 2px 2px 5px; scroll-snap-type: x mandatory; scrollbar-width: none; overscroll-behavior-x: contain; }
.disc-rail::-webkit-scrollbar { display: none; }
.disc-card { position: relative; flex: 0 0 calc((100% - 42px) / 4); min-width: 0; scroll-snap-align: start; border: 1px solid #eee4d8; border-radius: 18px; background: #fff; overflow: hidden; box-shadow: 0 8px 22px rgba(50,30,12,.05); transition: transform .2s ease, box-shadow .2s ease; }
.disc-card:hover { transform: translateY(-2px); box-shadow: 0 13px 28px rgba(50,30,12,.1); }
.disc-card-link { display: block; color: inherit; text-decoration: none; }
.disc-shelf.is-dark .disc-card { border-color: rgba(255,255,255,.09); background: #1b1510; color: #fff; box-shadow: none; }
.disc-shelf.is-dark .disc-card-media::after { content: ''; position: absolute; inset: 0; z-index: 1; background: linear-gradient(180deg, rgba(21,16,12,.08), rgba(21,16,12,.48)); pointer-events: none; }
.disc-card-media { position: relative; aspect-ratio: 1.45; overflow: hidden; background: #efe7db; }
.disc-card-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
.disc-photo-fallback { display: grid; place-items: center; width: 100%; height: 100%; color: #b7a99a; font-size: 9px; font-weight: 600; background: linear-gradient(135deg, #f4ede4, #e9dfd2); }
.disc-shelf.is-dark .disc-photo-fallback { color: #9a8b7e; background: #2b211a; }
.disc-badge { position: absolute; top: 10px; left: 10px; border-radius: 999px; background: #fffdf9; padding: 5px 9px; color: #3e3023; font-size: 8px; font-weight: 900; line-height: 1; box-shadow: 0 3px 9px rgba(40,25,12,.1); }
.disc-badge.is-new { background: #f26a2e; color: #17110c; }
.disc-time { position: absolute; bottom: 10px; left: 10px; display: inline-flex; align-items: center; gap: 4px; border-radius: 999px; background: #15100c; padding: 5px 9px; color: #fff; font-size: 8px; font-weight: 900; line-height: 1; }
.disc-fav { position: absolute; top: 10px; right: 10px; display: grid; place-items: center; width: 31px; height: 31px; border: 0; border-radius: 999px; background: rgba(34,26,19,.56); color: #fff; cursor: pointer; backdrop-filter: blur(5px); transition: background .18s ease, color .18s ease; }
.disc-fav:hover { background: rgba(34,26,19,.82); }
.disc-fav.is-fav { background: #fff; color: #f26a2e; }
.disc-rank { z-index: 2; position: absolute; right: 10px; bottom: -9px; color: #fff; font-family: Georgia, 'Times New Roman', serif; font-size: 61px; font-style: italic; font-weight: 400; line-height: 1; text-shadow: 0 4px 20px rgba(0,0,0,.3); }
.disc-card-body { padding: 12px 13px 14px; }
.disc-card-title { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.disc-card-title h3 { margin: 0; color: #15100c; font-size: 14px; line-height: 1.14; font-weight: 900; letter-spacing: -.025em; }
.disc-shelf.is-dark .disc-card-title h3 { color: #fff; }
.disc-rating { display: inline-flex; align-items: center; gap: 3px; flex: none; color: #3e342b; font-size: 9px; font-weight: 900; line-height: 1.3; }
.disc-rating svg { color: #f2a229; fill: #f2a229; }
.disc-shelf.is-dark .disc-rating { color: #fff; }
.disc-card-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin: 6px 0 0; color: #8a7b6d; font-size: 9px; font-weight: 700; }
.disc-meta-dot { color: #c5b5a5; }
.disc-open { display: inline-flex; align-items: center; gap: 4px; color: #2f8a50; }
.disc-open i { width: 5px; height: 5px; border-radius: 999px; background: #3db76b; }
.disc-shelf.is-dark .disc-card-meta { color: #b3a294; }
.disc-shelf.is-dark .disc-open { color: #5ed58a; }
.disc-shelf.is-dark .disc-open i { background: #5ed58a; }
.disc-no-reviews { margin: 8px 0 0; color: #b65b28; font-size: 8px; font-weight: 800; }
.disc-new-cta { display: flex; flex-direction: column; justify-content: space-between; min-height: 250px; border: 0; border-radius: 18px; background: #f26a2e; padding: 22px; color: #17110c; text-decoration: none; box-shadow: none; }
.disc-new-cta p { margin: 0; font-size: 27px; line-height: .97; font-weight: 900; letter-spacing: -.055em; }
.disc-new-cta em { font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-weight: 400; letter-spacing: -.04em; }
.disc-new-cta span { display: inline-flex; align-items: center; gap: 6px; font-size: 10px; font-weight: 900; }
.disc-arrow { position: absolute; top: 47%; right: -7px; z-index: 4; display: grid; place-items: center; width: 35px; height: 35px; transform: translateY(-50%); border: 1px solid #eee4d8; border-radius: 999px; background: #fff; color: #33281f; box-shadow: 0 7px 20px rgba(40,25,12,.16); cursor: pointer; }
.disc-arrow:hover { background: #f26a2e; border-color: #f26a2e; color: #fff; }
.disc-skeleton-wrap { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.disc-skeleton { height: 290px; border-radius: 18px; background: linear-gradient(90deg, #f0e7db 25%, #f8f1e9 50%, #f0e7db 75%); background-size: 200% 100%; animation: discShimmer 1.4s infinite; }
@keyframes discShimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
.resting { display: grid; grid-template-columns: .92fr 1.08fr; gap: 24px; overflow: hidden; border: 1px solid #f0dfcf; border-radius: 24px; padding: 26px; background: linear-gradient(135deg, #fff7ef 0%, #fffdf9 56%, #ffe7d5 100%); box-shadow: 0 16px 36px rgba(80, 45, 16, .06); }
.resting-copy { display: flex; flex-direction: column; justify-content: center; min-width: 0; }
.resting-kicker { display: inline-flex; align-items: center; gap: 6px; margin: 0 0 12px; color: #c4521d; font-size: 9px; font-weight: 900; letter-spacing: .13em; text-transform: uppercase; }
.resting-copy h3 { margin: 0; color: #17110c; font-size: clamp(32px, 3.6vw, 46px); font-weight: 900; line-height: .94; letter-spacing: -.06em; }
.resting-copy h3 em { color: #f26a2e; font-family: Georgia, 'Times New Roman', serif; font-weight: 500; font-style: italic; letter-spacing: -.045em; }
.resting-lead { max-width: 400px; margin: 14px 0 0; color: #756759; font-size: 12px; font-weight: 500; line-height: 1.65; }
.resting-actions { margin-top: 20px; }
.resting-all { display: inline-flex; align-items: center; gap: 7px; width: fit-content; border-radius: 999px; background: #17110c; color: #fff; padding: 11px 16px; font-size: 10px; font-weight: 900; text-decoration: none; }
.resting-all:hover { background: #2a241f; }
.resting-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; align-content: center; }
.resting-store { display: block; min-width: 0; border: 1px solid #f1e4d8; border-radius: 15px; background: #fffdf9; color: #17110c; text-decoration: none; overflow: hidden; transition: transform .2s ease, box-shadow .2s ease; }
.resting-store:hover { transform: translateY(-2px); box-shadow: 0 10px 22px rgba(71, 41, 18, .1); }
.resting-media { position: relative; aspect-ratio: 1.52; overflow: hidden; background: linear-gradient(135deg, #f7e9dc, #efd7c7); }
.resting-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
.resting-fallback { display: grid; place-items: center; height: 100%; color: #a88772; font-size: 17px; font-weight: 900; letter-spacing: .04em; }
.resting-back { position: absolute; left: 8px; bottom: 8px; display: inline-flex; align-items: center; gap: 4px; border-radius: 999px; background: rgba(23,17,12,.88); color: #fff; padding: 5px 8px; font-size: 8px; font-weight: 900; line-height: 1; backdrop-filter: blur(4px); }
.resting-name { margin: 9px 9px 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 900; letter-spacing: -.01em; }
.resting-meta { margin: 3px 9px 10px; color: #8e7f72; font-size: 9px; font-weight: 700; }

.disc-empty { display: flex; align-items: center; gap: 16px; border: 1px solid #eadfd2; border-radius: 20px; background: #fffdf9; padding: 26px; }
.disc-empty-icon { display: grid; place-items: center; flex: none; width: 52px; height: 52px; border-radius: 15px; background: #fff0e5; color: #d95b20; }
.disc-empty-kicker { margin: 0 0 5px; color: #b55425; font-size: 7px; font-weight: 900; letter-spacing: .14em; }
.disc-empty h3 { margin: 0; color: #17110c; font-size: 22px; font-weight: 900; letter-spacing: -.04em; }
.disc-empty p { max-width: 460px; margin: 6px 0 9px; color: #7d6f61; font-size: 11px; line-height: 1.5; }

@media (max-width: 1023px) {
  .disc { padding-left: 18px; padding-right: 18px; }
  .disc-panel-head h2 { font-size: clamp(28px, 4vw, 36px); }
  .disc-card { flex-basis: calc((100% - 28px) / 3); }
}
@media (max-width: 640px) {
  .resting { grid-template-columns: 1fr; gap: 18px; padding: 19px; border-radius: 19px; }
  .resting-copy h3 { font-size: 32px; }
  .resting-lead { font-size: 11px; margin-top: 11px; }
  .resting-actions { margin-top: 15px; }
  .resting-grid { gap: 9px; }
  .resting-media { aspect-ratio: 1.45; }
  .resting-name { font-size: 11px; }
  .disc { padding: 34px 14px 10px; }
  .disc-top { margin-bottom: 19px; }
  .disc-eyebrow { margin-bottom: 9px; font-size: 7px; letter-spacing: .15em; }
  .disc-tabs { gap: 6px; width: 100%; }
  .disc-tab { padding: 9px 12px; font-size: 10px; }
  .disc-tab-badge { padding: 2px 5px; font-size: 6px; }
  .disc-shelves { gap: 18px; }
  .disc-shelf.is-new, .disc-shelf.is-dark { border-radius: 22px; padding: 18px 14px 15px; }
  .disc-panel-head { align-items: flex-start; gap: 9px; margin-bottom: 14px; }
  .disc-panel-head-copy { gap: 9px; }
  .disc-panel-icon { width: 33px; height: 33px; border-radius: 10px; }
  .disc-panel-head h2 { font-size: 30px; }
  .disc-shelf.is-light .disc-panel-head h2 em, .disc-shelf.is-new .disc-panel-head h2 em { display: block; margin-left: 0; }
  .disc-panel-head p { margin-top: 6px; font-size: 10.5px; }
  .disc-see { padding-top: 3px; font-size: 9.5px; }
  .disc-rail { gap: 11px; padding-bottom: 4px; }
  .disc-card { flex-basis: calc((100% - 11px) / 2); border-radius: 15px; box-shadow: 0 6px 16px rgba(50,30,12,.05); }
  .disc-card-media { aspect-ratio: 1.18; }
  .disc-card-body { padding: 9px 9px 11px; }
  .disc-card-title { gap: 5px; }
  .disc-card-title h3 { font-size: 11.5px; }
  .disc-rating { font-size: 8px; }
  .disc-card-meta { gap: 4px; margin-top: 5px; font-size: 8px; }
  .disc-badge { top: 7px; left: 7px; padding: 4px 7px; font-size: 6.5px; }
  .disc-time { bottom: 7px; left: 7px; padding: 4px 7px; font-size: 6.5px; }
  .disc-fav { top: 7px; right: 7px; width: 26px; height: 26px; }
  .disc-rank { right: 7px; bottom: -7px; font-size: 48px; }
  .disc-arrow { display: none; }
  .disc-new-cta { min-height: 190px; border-radius: 15px; padding: 15px; }
  .disc-new-cta p { font-size: 21px; }
  .disc-new-cta span { font-size: 8px; }
  .disc-skeleton-wrap { grid-template-columns: repeat(2, 1fr); gap: 11px; }
  .disc-skeleton { height: 220px; }
  .disc-empty { align-items: flex-start; padding: 18px; }
  .disc-empty h3 { font-size: 19px; }
  .disc-empty p { font-size: 10px; }
}

/* ── Campus campaign layer: game board, HUD and quest language across the home ── */
.landing {
  background-color: #FAF5EF;
  background-image: url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='48'%20height='48'%3E%3Cpath%20d='M48%200H0v48'%20fill='none'%20stroke='%23F0E4D4'%20stroke-width='1.5'/%3E%3C/svg%3E");
  background-size: 48px 48px;
}

.campaign-hud {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  width: min(1132px, calc(100% - 48px));
  margin: 18px auto 0;
  padding: 10px 14px;
  border: 1px solid #E6D8C8;
  border-radius: 18px;
  background: #FFF8F1;
  color: #1C1511;
}

.hiw > .campaign-hud {
  width: 100%;
  margin: 0 0 28px;
}

.campaign-level {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  border: 1px solid #B94E22;
  border-radius: 11px;
  background: #B94E22;
  color: #FFFFFF;
  font-size: 16px;
  font-weight: 800;
  line-height: 1;
}

.campaign-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.campaign-kicker {
  color: #B94E22;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.13em;
  line-height: 1.1;
  text-transform: uppercase;
}

.campaign-copy strong {
  color: #1C1511;
  font-size: 12.5px;
  font-weight: 800;
  line-height: 1.2;
}

.campaign-meter {
  width: 140px;
  height: 10px;
  flex: 0 0 140px;
  margin-left: auto;
  overflow: hidden;
  border: 1px solid #D9C4AA;
  border-radius: 999px;
  background: #E6D8C8;
}

.campaign-meter span {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: #FF5B18;
}

.campaign-coin {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  border: 2px solid #C49245;
  border-radius: 50%;
  background: #F6C77E;
  color: #6C4A18;
  font-size: 11px;
  font-weight: 800;
  line-height: 1;
}

.campaign-reward {
  display: inline-flex;
  align-items: center;
  flex: none;
  border: 1px solid #BDE3CC;
  border-radius: 999px;
  background: #E8F6EE;
  padding: 6px 10px;
  color: #1B7F4B;
  font-size: 9.5px;
  font-weight: 900;
  line-height: 1;
}

.disc-top-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 11px;
}

.disc-top-head .disc-eyebrow {
  margin: 0;
}

.disc-xp-pill {
  display: inline-flex;
  align-items: center;
  flex: none;
  border: 1px solid #E6D8C8;
  border-radius: 999px;
  background: #FFF8F1;
  padding: 5px 10px;
  color: #B94E22;
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
}

.disc-panel-head-side {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex: none;
  flex-wrap: wrap;
  gap: 10px;
}

.disc-quest-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
  border: 1px solid #E6D8C8;
  border-radius: 999px;
  background: #FFF8F1;
  padding: 5px 10px;
  color: #5A4D45;
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
  white-space: nowrap;
}

.disc-quest-pill b {
  color: #B94E22;
  font-weight: 900;
}

.disc-shelf.is-dark .disc-quest-pill {
  border-color: rgba(255,255,255,.16);
  background: rgba(255,255,255,.06);
  color: #D7C6B5;
}

.disc-shelf.is-dark .disc-quest-pill b {
  color: #F6C77E;
}

.hiw-step-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.hiw-xp {
  display: inline-flex;
  align-items: center;
  flex: none;
  border: 1px solid #EAC9AC;
  border-radius: 999px;
  background: #FFF0E5;
  padding: 4px 9px;
  color: #B94E22;
  font-size: 10px;
  font-weight: 900;
  line-height: 1;
}

.hiw-num {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid #B94E22;
  border-radius: 10px;
  background: #B94E22;
  color: #FFFFFF;
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  font-size: 14px;
  font-weight: 800;
  line-height: 1;
}

.hiw-card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.hiw-card-meta .hiw-tag {
  margin: 0;
}

.hiw-card-xp {
  display: inline-flex;
  align-items: center;
  flex: none;
  border: 1px solid #C49245;
  border-radius: 999px;
  background: #F6C77E;
  padding: 4px 9px;
  color: #5E3A0C;
  font-size: 10px;
  font-weight: 900;
  line-height: 1;
}

.wrapped-reward-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.wrapped-reward-badge {
  border: 1px solid rgba(255,255,255,.16);
  border-radius: 999px;
  padding: 5px 9px;
  color: #F6C77E;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: .08em;
  line-height: 1;
  text-transform: uppercase;
}

.wrapped-reward-level {
  color: #FFF8F1;
  font-size: 10px;
  font-weight: 700;
}

.wrapped-reward-xp {
  border: 1px solid #C49245;
  border-radius: 999px;
  background: #F6C77E;
  padding: 5px 9px;
  color: #5E3A0C;
  font-size: 9px;
  font-weight: 900;
  line-height: 1;
}

@media (max-width: 640px) {
  .campaign-hud {
    width: calc(100% - 32px);
    flex-wrap: wrap;
    gap: 8px 10px;
    padding: 10px 12px;
  }

  .campaign-meter {
    display: none;
  }

  .campaign-reward {
    margin-left: auto;
  }

  .campaign-copy strong {
    font-size: 11.5px;
  }

  .disc-top-head {
    align-items: flex-start;
  }

  .disc-panel-head-side {
    gap: 6px;
  }

  .disc-quest-pill {
    padding: 4px 7px;
    font-size: 8px;
  }

  .hiw > .campaign-hud {
    margin-bottom: 22px;
  }

  .hiw-card-meta {
    margin-bottom: 16px;
  }
}
</style>
