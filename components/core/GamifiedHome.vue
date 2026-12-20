<template>
  <section class="errandr-wrap">
    <div class="errandr-hero">
      <!-- Decorative stars and coins sit on the page's dotted backdrop. -->
      <div class="bg-layer" aria-hidden="true">
        <div class="star-field">
          <span
            v-for="star in stars"
            :key="star.id"
            class="star"
            :style="{ left: star.x + '%', top: star.y + '%', width: star.size + 'px', height: star.size + 'px', animationDelay: star.delay }"
          >
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 1.4 14.6 9.4 22.6 12 14.6 14.6 12 22.6 9.4 14.6 1.4 12 9.4 9.4Z" fill="currentColor" />
            </svg>
          </span>
        </div>
      </div>

      <!-- Clickable coins live in the margins, above the decorative grid -->
      <div class="coin-field" role="group" aria-label="Collect coins">
        <button
          v-for="coin in coins"
          v-show="coin.visible"
          :key="coin.id"
          type="button"
          class="coin"
          :class="[{ 'coin-left': coin.side === 'left', 'coin-right': coin.side === 'right', popping: coin.popping }]"
          :style="{ top: coin.top + '%' }"
          :aria-label="`Collect a gold coin. ${coinsCollected} collected so far.`"
          @click="collectCoin(coin)"
        >
          <span class="coin-art" :style="{ animationDelay: coin.delay }">
            <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="13" fill="#F6C77E" stroke="#C49245" stroke-width="2" />
              <circle cx="16" cy="16" r="8.5" fill="none" stroke="#FFE3B4" stroke-width="2" />
              <path d="M16 9.5v13M12.5 13.2h7M12.5 18.8h7" fill="none" stroke="#9B6C2F" stroke-width="2" stroke-linecap="round" />
            </svg>
          </span>
        </button>
      </div>

      <!-- Top HUD -->
      <div class="hud-top">
        <div class="hud-left">
          <span class="level-badge" :aria-label="`Level ${level}`">{{ level }}</span>
          <div class="hud-copy">
            <span class="hud-level-label">Level {{ level }} · Courier</span>
            <div
              class="xp-track"
              role="progressbar"
              aria-label="Experience points toward the next level"
              aria-valuemin="0"
              aria-valuemax="100"
              :aria-valuenow="Math.round(xpProgress)"
            >
              <span class="xp-fill" :style="{ width: xpProgress + '%' }"></span>
            </div>
          </div>
          <div class="coin-counter" aria-live="polite" :aria-label="`${coinsCollected} coins collected`">
            <svg viewBox="0 0 24 24" aria-hidden="true" class="mini-coin">
              <circle cx="12" cy="12" r="9.5" fill="#F6C77E" stroke="#C49245" stroke-width="1.6" />
              <path d="M12 7v10M9.2 9.6h5.6M9.2 14.4h5.6" fill="none" stroke="#9B6C2F" stroke-width="1.7" stroke-linecap="round" />
            </svg>
            <span>{{ coinsCollected }}</span>
          </div>
          <span v-if="xpFloatVisible" :key="xpFloatKey" class="xp-float" aria-live="polite">{{ xpFloatText }}</span>
        </div>

        <div class="hud-right">
          <span class="chip">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.4 2.2c1.7 2.2 4.8 3 5.8 6.1 1 3.3-.8 6.9-4 8.1.1-2.2-.8-3.7-2.4-5.1.3 2.2-.6 3.8-2.3 5.5-1.6-1.4-2.2-3.3-1.8-5.3.5-2.4 2.6-3.9 3.3-5.7.4-1 .5-2.1 1.4-3.6Z" fill="#FF5B18" /></svg>
            {{ streakDays }}-day streak
          </span>
          <span class="chip">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v3.2a4.5 4.5 0 0 1-4.5 4.5h-1A4.5 4.5 0 0 1 7 7.2V4Zm0 1.8H4.2v1.1A3.1 3.1 0 0 0 7.3 10m9.7-4.2h2.8v1.1A3.1 3.1 0 0 1 16.7 10M12 12.8V16m-3 3.2h6m-4.8 0v1.7h3.6V19.2" fill="none" stroke="#C4521F" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
            Campus rank #{{ rank }}
          </span>
        </div>
      </div>

      <div class="hero-main">
        <!-- Copy column -->
        <div class="copy-col">
          <div class="carousel-copy">
            <div
              v-for="(message, i) in messages"
              :key="i"
              class="carousel-slide"
              :class="{ active: i === currentSlide }"
              :aria-hidden="i === currentSlide ? undefined : 'true'"
            >
              <p class="eyebrow carousel-eyebrow">{{ message.eyebrow }}</p>
              <component
                :is="i === currentSlide ? 'h1' : 'div'"
                class="carousel-headline"
              >
                <span class="line">{{ message.headlinePrefix }}</span>
                <span class="line highlight">{{ message.headlineHighlight }}</span>
              </component>
              <p class="lede carousel-lede">{{ message.subtext }}</p>
            </div>
          </div>

          <div ref="searchArea" class="search-wrap">
            <form class="search-form" role="search" @submit.prevent="submitSearch">
              <Search class="search-icon" aria-hidden="true" />
              <label class="sr-only" for="gamified-vendor-search">Search for a vendor</label>
              <input
                id="gamified-vendor-search"
                class="search-input"
                type="search"
                autocomplete="off"
                placeholder="Search food, stores or errands"
                :value="query"
                @input="onQueryInput"
                @focus="emit('search-focus')"
                @keydown.esc="emit('search-close')"
              />
              <button type="submit" class="search-submit">Search</button>
            </form>

            <div v-if="showSuggestions" class="suggestions" role="listbox" aria-label="Matching vendors">
              <template v-if="suggestions.length">
                <NuxtLink
                  v-for="vendor in suggestions"
                  :key="vendor._id"
                  :to="`/vendors/${vendor._id}`"
                  class="sug-item"
                  role="option"
                  @click="emit('search-close')"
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
                  <ArrowRight class="sug-arrow" aria-hidden="true" />
                </NuxtLink>
              </template>
              <p v-else-if="searching" class="sug-state">Searching vendors...</p>
              <p v-else class="sug-state">No stores match that yet.</p>
              <NuxtLink
                v-if="query.trim()"
                :to="{ path: '/vendors', query: { q: query.trim() } }"
                class="sug-all"
                @click="emit('search-close')"
              >
                See all vendors for “{{ query.trim() }}”
              </NuxtLink>
            </div>
          </div>

          <div class="playbook" role="group" aria-label="Ways to use Erranders">
            <NuxtLink to="/vendors" class="play play-primary">
              <span class="play-icon"><UtensilsCrossed class="w-4 h-4" aria-hidden="true" /></span>
              <span class="play-copy"><strong>Normal Order</strong><small>Food & store runs</small></span>
            </NuxtLink>
            <button type="button" class="play" @click="startGroupOrder">
              <span class="play-icon"><Users class="w-4 h-4" aria-hidden="true" /></span>
              <span class="play-copy"><strong>Group Order</strong><small>One cart, split pay</small></span>
            </button>
            <NuxtLink to="/dashboard/recurring-orders" class="play">
              <span class="play-icon"><Repeat class="w-4 h-4" aria-hidden="true" /></span>
              <span class="play-copy"><strong>Meal Autopilot</strong><small>Recurring deliveries</small></span>
            </NuxtLink>
            <NuxtLink to="/errands/custom" class="play">
              <span class="play-icon"><PackageSearch class="w-4 h-4" aria-hidden="true" /></span>
              <span class="play-copy"><strong>Custom Errand</strong><small>Laundry, parcels, anything</small></span>
            </NuxtLink>
          </div>
        </div>

        <!-- Scene column -->
        <div class="scene-col">
          <div class="scene-card" :data-stage="stage">
            <div class="scene-visual" :style="sceneVisualStyle">
              <svg
                class="scene-svg"
                viewBox="0 0 1440 900"
                preserveAspectRatio="xMidYMax slice"
                role="img"
                :aria-label="sceneAriaLabel"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <clipPath :id="ids.clip">
                    <rect width="1440" height="900" />
                  </clipPath>

                  <g :id="ids.far">
                    <g fill="#FFF8F1">
                      <ellipse cx="64" cy="96" rx="32" ry="12" />
                      <ellipse cx="88" cy="84" rx="22" ry="15" />
                      <ellipse cx="510" cy="116" rx="34" ry="12" />
                      <ellipse cx="486" cy="104" rx="20" ry="14" />
                    </g>
                    <g fill="#F4DFC9">
                      <rect x="18" y="252" width="216" height="184" rx="6" />
                      <rect x="10" y="238" width="232" height="18" rx="4" fill="#EED1B2" />
                    </g>
                    <g fill="#E7C6A7">
                      <rect x="36" y="270" width="16" height="166" />
                      <rect x="74" y="270" width="16" height="166" />
                      <rect x="112" y="270" width="16" height="166" />
                      <rect x="150" y="270" width="16" height="166" />
                      <rect x="188" y="270" width="16" height="166" />
                    </g>
                    <rect x="54" y="286" width="148" height="58" rx="5" fill="#FFF8F1" opacity=".74" />
                    <g>
                      <rect x="314" y="178" width="66" height="258" fill="#F4DFC9" />
                      <rect x="304" y="162" width="86" height="20" rx="4" fill="#EED1B2" />
                      <circle cx="347" cy="200" r="18" fill="#FFF8F1" stroke="#E6D8C8" stroke-width="4" />
                      <path d="M347 188v12l9 6" fill="none" stroke="#5A4D45" stroke-width="3" stroke-linecap="round" />
                      <rect x="340" y="240" width="14" height="60" fill="#E7C6A7" />
                    </g>
                    <g>
                      <rect x="432" y="264" width="156" height="172" rx="5" fill="#F4DFC9" />
                      <rect x="424" y="248" width="172" height="18" rx="4" fill="#EED1B2" />
                      <rect x="454" y="286" width="30" height="28" fill="#FFF8F1" opacity=".72" />
                      <rect x="506" y="286" width="30" height="28" fill="#FFF8F1" opacity=".72" />
                      <rect x="454" y="338" width="30" height="28" fill="#FFF8F1" opacity=".72" />
                      <rect x="506" y="338" width="30" height="28" fill="#FFF8F1" opacity=".72" />
                    </g>
                  </g>

                  <g :id="ids.mid">
                    <g>
                      <rect x="48" y="356" width="10" height="80" rx="4" fill="#B67A48" />
                      <circle cx="53" cy="332" r="34" fill="#8FAF7A" />
                      <circle cx="31" cy="350" r="22" fill="#8FAF7A" />
                      <circle cx="78" cy="348" r="22" fill="#7EA66B" />
                    </g>
                    <g>
                      <rect x="238" y="350" width="10" height="86" rx="4" fill="#B67A48" />
                      <circle cx="243" cy="326" r="32" fill="#8FAF7A" />
                      <circle cx="222" cy="346" r="20" fill="#7EA66B" />
                      <circle cx="268" cy="344" r="21" fill="#8FAF7A" />
                    </g>
                    <g>
                      <rect x="484" y="356" width="10" height="80" rx="4" fill="#B67A48" />
                      <circle cx="489" cy="332" r="34" fill="#8FAF7A" />
                      <circle cx="467" cy="350" r="22" fill="#7EA66B" />
                      <circle cx="514" cy="348" r="22" fill="#8FAF7A" />
                    </g>
                    <g>
                      <rect x="128" y="300" width="6" height="136" fill="#6D6358" />
                      <rect x="118" y="294" width="26" height="8" rx="4" fill="#6D6358" />
                      <circle cx="131" cy="286" r="9" fill="#F6C77E" />
                    </g>
                    <g>
                      <rect x="388" y="300" width="6" height="136" fill="#6D6358" />
                      <rect x="378" y="294" width="26" height="8" rx="4" fill="#6D6358" />
                      <circle cx="391" cy="286" r="9" fill="#F6C77E" />
                    </g>
                    <g>
                      <rect x="548" y="300" width="6" height="136" fill="#6D6358" />
                      <rect x="538" y="294" width="26" height="8" rx="4" fill="#6D6358" />
                      <circle cx="551" cy="286" r="9" fill="#F6C77E" />
                    </g>
                    <g>
                      <rect x="286" y="392" width="100" height="10" rx="5" fill="#B67A48" />
                      <rect x="296" y="402" width="10" height="34" fill="#9B643D" />
                      <rect x="366" y="402" width="10" height="34" fill="#9B643D" />
                      <rect x="322" y="372" width="28" height="20" rx="3" fill="#B67A48" />
                    </g>
                  </g>

                  <g :id="ids.groundDashes">
                    <rect x="24" y="490" width="70" height="7" rx="3.5" fill="#DFB78B" />
                    <rect x="144" y="490" width="70" height="7" rx="3.5" fill="#DFB78B" />
                    <rect x="264" y="490" width="70" height="7" rx="3.5" fill="#DFB78B" />
                    <rect x="384" y="490" width="70" height="7" rx="3.5" fill="#DFB78B" />
                    <rect x="504" y="490" width="70" height="7" rx="3.5" fill="#DFB78B" />
                  </g>
                </defs>

                <g :clip-path="`url(#${ids.clip})`">
                  <rect width="1440" height="900" fill="#FFF1E2" />

                  <!-- open sky and clouds -->
                  <g class="cloud-layer" fill="#FFF8F1" opacity=".92" aria-hidden="true">
                    <g transform="translate(150 150)">
                      <ellipse cx="0" cy="0" rx="112" ry="31" />
                      <ellipse cx="-52" cy="-19" rx="64" ry="35" />
                      <ellipse cx="54" cy="-10" rx="54" ry="25" />
                    </g>
                    <g transform="translate(520 92)">
                      <ellipse cx="0" cy="0" rx="82" ry="22" />
                      <ellipse cx="-38" cy="-14" rx="47" ry="26" />
                      <ellipse cx="40" cy="-8" rx="38" ry="19" />
                    </g>
                    <g transform="translate(1060 118)">
                      <ellipse cx="0" cy="0" rx="102" ry="27" />
                      <ellipse cx="-48" cy="-17" rx="58" ry="31" />
                      <ellipse cx="50" cy="-8" rx="46" ry="22" />
                    </g>
                    <g transform="translate(1320 205)">
                      <ellipse cx="0" cy="0" rx="72" ry="20" />
                      <ellipse cx="-34" cy="-12" rx="42" ry="23" />
                      <ellipse cx="36" cy="-7" rx="34" ry="17" />
                    </g>
                  </g>

                  <!-- full-width campus skyline -->
                  <g :transform="`translate(0 ${BACKDROP_TY}) scale(${BACKDROP_SCALE})`">
                    <g :transform="`translate(${farShift} 0)`">
                      <use :href="`#${ids.far}`" />
                      <use :href="`#${ids.far}`" x="600" />
                      <use :href="`#${ids.far}`" x="1200" />
                    </g>
                    <g :transform="`translate(${midShift} 0)`">
                      <use :href="`#${ids.mid}`" />
                      <use :href="`#${ids.mid}`" x="600" />
                      <use :href="`#${ids.mid}`" x="1200" />
                    </g>
                    <rect x="0" y="436" width="1800" height="124" fill="#F6E2C8" />
                    <rect x="0" y="436" width="1800" height="5" fill="#E9C9A6" />
                    <g :transform="`translate(${groundShift} 0)`">
                      <use :href="`#${ids.groundDashes}`" />
                      <use :href="`#${ids.groundDashes}`" x="600" />
                      <use :href="`#${ids.groundDashes}`" x="1200" />
                    </g>
                    <line x1="0" y1="449" x2="1800" y2="449" stroke="#DFB78B" stroke-width="5" stroke-dasharray="70 50" opacity=".8" />
                  </g>

                  <!-- foreground story stage -->
                  <g class="scene-story" :transform="`translate(${STORY_TX} ${STORY_TY}) scale(${STORY_SCALE})`">

                  <!-- speed lines and dust during the run -->
                  <g :style="{ opacity: speedOpacity }" aria-hidden="true">
                    <g stroke="#E2B58A" stroke-width="4" stroke-linecap="round">
                      <path d="M104 274h48" />
                      <path d="M86 292h58" />
                      <path d="M118 310h38" />
                      <path d="M92 330h46" />
                    </g>
                    <g fill="#D7B18C">
                      <circle :cx="188 + dustA" cy="424" r="9" opacity=".7" />
                      <circle :cx="164 + dustB" cy="432" r="6" opacity=".5" />
                      <circle :cx="207 + dustC" cy="430" r="5" opacity=".45" />
                    </g>
                  </g>

                  <!-- canteen: scrolls away during the run -->
                  <g :transform="`translate(${canteenX} 0)`">
                    <rect x="18" y="224" width="10" height="212" fill="#A8673B" />
                    <rect x="172" y="224" width="10" height="212" fill="#A8673B" />
                    <path d="M0 198 200 198 214 224 -14 224Z" fill="#FFF8F1" />
                    <path d="M0 198 28 198 20 224 -14 224Z" fill="#FF5B18" />
                    <path d="M56 198 84 198 76 224 48 224Z" fill="#FF5B18" />
                    <path d="M112 198 140 198 132 224 104 224Z" fill="#FF5B18" />
                    <path d="M168 198 196 198 188 224 160 224Z" fill="#FF5B18" />
                    <rect x="42" y="168" width="126" height="28" rx="6" fill="#FFF8F1" stroke="#E6D8C8" />
                    <text x="105" y="187" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="700" fill="#1C1511">{{ current.vendorSign }}</text>

                    <!-- vendor, behind the counter -->
                    <g>
                      <rect x="91" y="288" width="44" height="56" rx="17" fill="#FFF8F1" />
                      <path d="M99 300h28v20H99Z" fill="#FF5B18" opacity=".9" />
                      <circle cx="113" cy="264" r="24" fill="#8D5A3B" />
                      <path d="M89 257c2-22 46-22 48 0-9-9-38-9-48 0Z" fill="#1C1511" />
                      <circle cx="104" cy="264" r="2.4" fill="#1C1511" />
                      <circle cx="123" cy="264" r="2.4" fill="#1C1511" />
                      <path d="M105 274c5 5 11 5 16 0" fill="none" stroke="#4C2A18" stroke-width="2.6" stroke-linecap="round" />
                      <path d="M94 302c-8 6-10 14-11 21" fill="none" stroke="#8D5A3B" stroke-width="10" stroke-linecap="round" />
                      <path d="M133 300c13 3 18 10 23 17" fill="none" stroke="#8D5A3B" stroke-width="10" stroke-linecap="round" />
                      <circle cx="158" cy="319" r="7" fill="#8D5A3B" />
                    </g>
                    <g fill="#FFF8F1" stroke="#E6D8C8" stroke-width="2">
                      <circle cx="62" cy="316" r="10" />
                      <circle cx="77" cy="300" r="7" />
                      <circle cx="52" cy="298" r="6" />
                    </g>
                    <rect x="10" y="336" width="180" height="100" rx="8" fill="#E7C59E" />
                    <rect x="10" y="336" width="180" height="14" rx="7" fill="#D6A97A" />
                  </g>

                  <!-- hostel: scrolls in and stops at the end -->
                  <g :transform="`translate(${hostelX} 0)`">
                    <rect x="10" y="214" width="244" height="222" rx="6" fill="#F8E9D8" />
                    <rect x="4" y="202" width="256" height="16" rx="4" fill="#EED1B2" />
                    <rect x="67" y="228" width="130" height="26" rx="6" fill="#FFF8F1" stroke="#E6D8C8" />
                    <text x="132" y="246" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" fill="#1C1511">HOSTEL</text>
                    <rect x="36" y="282" width="40" height="36" rx="4" fill="#FFF8F1" stroke="#E6D8C8" />
                    <rect x="188" y="282" width="40" height="36" rx="4" fill="#FFF8F1" stroke="#E6D8C8" />
                    <rect x="98" y="302" width="74" height="134" rx="6" fill="#B67A48" />
                    <rect x="106" y="312" width="58" height="114" rx="3" fill="#A3663D" />
                    <!-- customer at the hostel door -->
                    <g :transform="`translate(0 ${customerBob})`">
                      <rect x="116" y="388" width="12" height="48" rx="6" fill="#2F4664" />
                      <rect x="132" y="388" width="12" height="48" rx="6" fill="#2F4664" />
                      <rect x="112" y="428" width="20" height="10" rx="5" fill="#F7E7CF" />
                      <rect x="132" y="428" width="20" height="10" rx="5" fill="#F7E7CF" />
                      <path d="M112 350Q130 338 148 350L146 392L114 392Z" fill="#3B82F6" />
                      <circle cx="130" cy="324" r="22" fill="#8D5A3B" />
                      <path d="M108 318c3-20 42-20 46 0-8-9-38-9-46 0Z" fill="#1C1511" />
                      <circle cx="122" cy="324" r="2.3" fill="#1C1511" />
                      <circle cx="138" cy="324" r="2.3" fill="#1C1511" />
                      <path d="M122 333c5 4 11 4 16 0" fill="none" stroke="#4C2A18" stroke-width="2.4" stroke-linecap="round" />
                      <path d="M116 353c-12 4-18 10-22 18" fill="none" stroke="#8D5A3B" stroke-width="10" stroke-linecap="round" />
                      <path d="M145 353c-10 7-18 15-27 25" fill="none" stroke="#8D5A3B" stroke-width="10" stroke-linecap="round" />
                      <circle cx="92" cy="372" r="7" fill="#8D5A3B" />
                      <circle cx="116" cy="379" r="7" fill="#8D5A3B" />
                    </g>
                  </g>

                  <!-- Ninja: articulated limbs, run cycle, and face -->
                  <g class="ninja-jump" :class="{ 'is-jumping': ninjaJumping }">
                    <g v-if="ninjaSparkle" class="ninja-sparkles" :transform="`translate(${NINJA_X} 300)`" aria-hidden="true">
                      <g v-for="sp in sparkles" :key="sp.id" :transform="`translate(${sp.x} ${sp.y}) scale(${sp.size})`">
                        <path d="M0 -10 2.6 -2.6 10 0 2.6 2.6 0 10 -2.6 2.6 -10 0 -2.6 -2.6Z" fill="#F6C77E" class="sparkle" />
                      </g>
                    </g>

                    <g :transform="`translate(${NINJA_X} ${GROUND_Y + ninjaBob}) scale(${ninjaFlip} 1)`">
                      <!-- legs: thigh and shin groups rotate at hip and knee -->
                      <g :transform="`rotate(${leftThigh} -16 -74)`">
                        <rect x="-26" y="-76" width="20" height="38" rx="9" fill="#3D5A80" />
                        <g :transform="`rotate(${leftShin} -16 -40)`">
                          <rect x="-25" y="-42" width="18" height="38" rx="8" fill="#2F4664" />
                          <rect x="-31" y="-8" width="32" height="12" rx="6" fill="#F7E7CF" />
                        </g>
                      </g>
                      <g :transform="`rotate(${rightThigh} 16 -74)`">
                        <rect x="6" y="-76" width="20" height="38" rx="9" fill="#3D5A80" />
                        <g :transform="`rotate(${rightShin} 16 -40)`">
                          <rect x="7" y="-42" width="18" height="38" rx="8" fill="#2F4664" />
                          <rect x="-1" y="-8" width="32" height="12" rx="6" fill="#F7E7CF" />
                        </g>
                      </g>

                      <!-- arms: upper arm and forearm groups rotate at shoulder and elbow -->
                      <g :transform="`rotate(${leftUpperArm} -34 -120)`">
                        <rect x="-42" y="-124" width="16" height="34" rx="8" fill="#8D5A3B" />
                        <g :transform="`rotate(${leftForearm} -34 -94)`">
                          <rect x="-40" y="-96" width="13" height="32" rx="6.5" fill="#8D5A3B" />
                          <circle cx="-33.5" cy="-64" r="8" fill="#8D5A3B" />
                        </g>
                      </g>
                      <g :transform="`rotate(${rightUpperArm} 34 -120)`">
                        <rect x="26" y="-124" width="16" height="34" rx="8" fill="#8D5A3B" />
                        <g :transform="`rotate(${rightForearm} 34 -94)`">
                          <rect x="27" y="-96" width="13" height="32" rx="6.5" fill="#8D5A3B" />
                          <circle cx="33.5" cy="-64" r="8" fill="#8D5A3B" />
                        </g>
                      </g>

                      <!-- tee drawn after the arms so the chest logo is always visible -->
                      <path d="M-36 -126Q0 -138 36 -126L30 -72Q0 -64 -30 -72Z" fill="#FF5B18" />
                      <path d="M-17 -126Q0 -118 17 -126" fill="none" stroke="#FFF8F1" stroke-width="4" stroke-linecap="round" opacity=".75" />
                      <g transform="translate(-3 -109)" fill="none" stroke="#FFF8F1" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M-10 -4H8L10 13H-8Z" />
                        <path d="M-6 -4C-6 -12 6 -12 6 -4" />
                        <path d="M-20 -2h6M-21 5h6M-20 12h6" />
                      </g>

                      <!-- face: short black hair, friendly smile, not masked -->
                      <rect x="-8" y="-148" width="16" height="18" fill="#8D5A3B" />
                      <circle cx="0" cy="-164" r="26" fill="#8D5A3B" />
                      <path d="M-26 -170C-23 -196 23 -196 26 -170C16 -182 -16 -182 -26 -170Z" fill="#1C1511" />
                      <circle cx="-9" cy="-165" r="2.6" fill="#1C1511" />
                      <circle cx="9" cy="-165" r="2.6" fill="#1C1511" />
                      <path d="M-9 -153c6 6 12 6 18 0" fill="none" stroke="#4C2A18" stroke-width="2.8" stroke-linecap="round" />
                    </g>
                  </g>

                  <!-- Kraft bag: handles the pickup, back carry and handoff -->
                  <g :transform="`translate(${bag.x} ${bag.y}) rotate(${bag.rot})`">
                    <path d="M-13 -25C-13 -43 13 -43 13 -25" fill="none" stroke="#B67A48" stroke-width="4" stroke-linecap="round" />
                    <rect x="-21" y="-27" width="42" height="52" rx="5" fill="#D9A66B" />
                    <rect x="-12" y="-10" width="24" height="19" rx="4" fill="#FF5B18" />
                    <g v-if="orderType === 'food'" transform="translate(0 0)" fill="none" stroke="#FFF8F1" stroke-width="2.2" stroke-linecap="round">
                      <path d="M-7 0h14l-2 6H-5Z" />
                      <path d="M-4 4h8M-3 -3c0-2 2-2 2 0M2 -3c0-2 2-2 2 0" />
                    </g>
                    <g v-else-if="orderType === 'parcel'" transform="translate(0 0)" fill="none" stroke="#FFF8F1" stroke-width="2.2" stroke-linejoin="round">
                      <path d="M-7 1L0 -2 7 1 7 7 0 9 -7 7Z" />
                      <path d="M-7 1 0 4 7 1M0 4v5" />
                    </g>
                    <g v-else-if="orderType === 'groceries'" transform="translate(0 0)" fill="none" stroke="#FFF8F1" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M-7 3h14l-2 6H-5Z" />
                      <path d="M-3 3c0-4 6-4 6 0" />
                      <path d="M-1 -2c1-3 4-4 6-4-1 2-2 4-6 4Z" />
                    </g>
                    <g v-else transform="translate(0 0)" fill="none" stroke="#FFF8F1" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M-7 -2h14v11H-7Z" />
                      <path d="M-4 2h8M-4 5h8M2 -2v-3h4v3" />
                    </g>
                  </g>
                  </g>
                </g>
              </svg>

              <!-- delivered banner -->
              <div v-if="delivered" class="delivery-banner" :style="bannerStyle">Order delivered successfully</div>

              <!-- wallet cards -->
              <div v-if="delivered" class="wallet-row" :style="walletStyle">
                <button
                  type="button"
                  class="wallet-card"
                  :disabled="walletEase < 0.55"
                  :aria-label="`Ninja wallet plus ${formatNaira(current.ninjaAmount)}. ${tooltips['ninja-wallet']}`"
                  @mouseenter="setTip('ninja-wallet')"
                  @mouseleave="clearTip('ninja-wallet')"
                  @focus="setTip('ninja-wallet')"
                  @blur="clearTip('ninja-wallet')"
                >
                  <span class="wallet-title">Ninja wallet</span>
                  <span class="wallet-amount">+{{ formatNaira(ninjaWalletAmount) }}</span>
                </button>
                <button
                  type="button"
                  class="wallet-card"
                  :disabled="walletEase < 0.55"
                  :aria-label="`Vendor wallet plus ${formatNaira(current.vendorAmount)}. ${tooltips['vendor-wallet']}`"
                  @mouseenter="setTip('vendor-wallet')"
                  @mouseleave="clearTip('vendor-wallet')"
                  @focus="setTip('vendor-wallet')"
                  @blur="clearTip('vendor-wallet')"
                >
                  <span class="wallet-title">Vendor wallet</span>
                  <span class="wallet-amount">+{{ formatNaira(vendorWalletAmount) }}</span>
                </button>
              </div>

              <!-- rating row -->
              <div v-if="delivered" class="rating-row" role="group" aria-label="Rate your Errand Ninja">
                <span class="rating-caption">Rate your ninja</span>
                <div class="rating-stars">
                  <button
                    v-for="star in 5"
                    :key="star"
                    type="button"
                    class="star-btn"
                    :class="{ active: rating >= star }"
                    :aria-label="`Rate your ninja ${star} out of 5`"
                    @click="rate(star)"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2.4 14.9 8.5 21.6 9.5 16.8 14.1 18 20.8 12 17.6 6 20.8 7.2 14.1 2.4 9.5 9.1 8.5Z" fill="currentColor" />
                    </svg>
                  </button>
                </div>
                <span v-if="ratedThisRun" class="rating-thanks">+10 XP</span>
              </div>

              <!-- transparent, keyboard-accessible scene hotspots -->
              <button
                type="button"
                class="hotspot vendor-hotspot"
                :disabled="!vendorHotspotActive"
                :aria-label="`Vendor. ${tooltips.vendor}`"
                @mouseenter="setTip('vendor')"
                @mouseleave="clearTip('vendor')"
                @focus="setTip('vendor')"
                @blur="clearTip('vendor')"
              ></button>
              <button
                type="button"
                class="hotspot customer-hotspot"
                :disabled="!customerHotspotActive"
                :aria-label="`Customer. ${tooltips.customer}`"
                @mouseenter="setTip('customer')"
                @mouseleave="clearTip('customer')"
                @focus="setTip('customer')"
                @blur="clearTip('customer')"
              ></button>
              <button
                type="button"
                class="hotspot ninja-hotspot"
                :disabled="!sceneInteractive"
                aria-label="High-five the Errand Ninja for 5 XP"
                @click="punchNinja"
              ></button>
            </div>

            <div class="scene-chip" aria-live="polite">{{ chipText }}</div>
            <div v-if="tooltipText" class="scene-tooltip" :class="`tip-${activeTip}`" role="tooltip">{{ tooltipText }}</div>
          </div>

          <!-- transport controls -->
          <div class="controls">
            <button type="button" class="control-btn primary-control" :aria-label="playing ? 'Pause story' : 'Play story'" @click="togglePlay">
              <svg v-if="playing" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" /></svg>
              <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5v13l11-6.5Z" fill="currentColor" /></svg>
              <span>{{ playing ? 'Pause' : 'Play' }}</span>
            </button>
            <button type="button" class="control-btn" aria-label="Replay story" @click="replay">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8a7.5 7.5 0 1 1 1.3 8.8M5 4v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
              <span>Replay</span>
            </button>
            <div class="speed-group" role="group" aria-label="Playback speed">
              <button
                v-for="speedOption in speedOptions"
                :key="speedOption"
                type="button"
                class="speed-btn"
                :class="{ active: speed === speedOption }"
                :aria-pressed="speed === speedOption"
                @click="speed = speedOption"
              >
                {{ speedOption }}x
              </button>
            </div>
            <label class="sr-only" for="story-timeline">Story timeline</label>
            <input
              id="story-timeline"
              class="scrubber"
              type="range"
              min="0"
              max="1"
              step="0.001"
              :value="t"
              aria-label="Story timeline"
              @input="onScrub"
            />
          </div>
        </div>
      </div>

      <!-- Interactive quest tracker -->
      <div class="quest-tracker" role="group" aria-label="Order progress">
        <div class="quest-nodes-wrap">
          <div class="quest-rail" aria-hidden="true">
            <span
              v-for="(stage, index) in questStages.slice(1)"
              :key="stage.key"
              class="quest-seg"
              :class="{ done: t >= stage.doneAt }"
              :style="{ left: index * 33.333 + '%' }"
            ></span>
          </div>
          <div class="quest-nodes">
            <button
              v-for="(stage, index) in questStages"
              :key="stage.key"
              type="button"
              class="quest-node"
              :class="{ done: t >= stage.doneAt }"
              :aria-label="`Jump to ${stage.label}`"
              @click="jumpTo(stage)"
            >
              <span class="quest-dot">
                <svg v-if="t >= stage.doneAt" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5 10 17l8.5-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
                <span v-else>{{ index + 1 }}</span>
              </span>
              <span class="quest-label">{{ stage.label }}</span>
            </button>
          </div>
        </div>
      </div>

      <div v-if="levelUpVisible" class="level-up-banner" role="status">Level up! Level {{ levelUpLevel }}</div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { ArrowRight, PackageSearch, Repeat, Search, Users, UtensilsCrossed } from 'lucide-vue-next'

type OrderType = 'food' | 'parcel' | 'groceries' | 'print'
type HeroMessage = {
  eyebrow: string
  headlinePrefix: string
  headlineHighlight: string
  subtext: string
}

const props = defineProps<{
  query: string
  suggestions: any[]
  searching: boolean
  showSuggestions: boolean
  messages: HeroMessage[]
  activeIndex: number
}>()

const currentSlide = computed(() => props.messages.length ? props.activeIndex % props.messages.length : 0)

const emit = defineEmits<{
  (e: 'update:query', value: string): void
  (e: 'search-focus'): void
  (e: 'search-input'): void
  (e: 'search-close'): void
  (e: 'search-submit'): void
  (e: 'group-order'): void
}>()

type Stage = 'idle' | 'pickup' | 'running' | 'handover' | 'delivered'
type Tip = 'vendor' | 'customer' | 'ninja-wallet' | 'vendor-wallet'

/** All placeholder money in one place. */
const pricing: Record<OrderType, {
  label: string
  noun: string
  vendorSign: string
  vendorAmount: number
  ninjaAmount: number
}> = {
  food: { label: 'Food', noun: 'order', vendorSign: 'CANTEEN', vendorAmount: 3500, ninjaAmount: 800 },
  parcel: { label: 'Parcel', noun: 'parcel', vendorSign: 'PARCEL POINT', vendorAmount: 2200, ninjaAmount: 600 },
  groceries: { label: 'Groceries', noun: 'groceries', vendorSign: 'GROCERY MART', vendorAmount: 4200, ninjaAmount: 700 },
  print: { label: 'Print', noun: 'print job', vendorSign: 'PRINT SHOP', vendorAmount: 1200, ninjaAmount: 400 },
}

const speedOptions = [0.5, 1, 2]

/** Timeline breakpoints. */
const PICKUP_END = 0.22
const RUN_END = 0.62
const HANDOVER_END = 0.74
const FADE_START = 0.96
const DURATION_MS = 16000
const XP_PER_LEVEL = 150
const GROUND_Y = 436
const NINJA_X = 270

/** Wide-screen stage: the 600×560 story is scaled onto a 1440×900 campus backdrop. */
const STORY_SCALE = 1.1
const STORY_TX = 380
const STORY_GROUND_Y = 880
const STORY_TY = STORY_GROUND_Y - GROUND_Y * STORY_SCALE
const BACKDROP_SCALE = 1.35
const BACKDROP_TY = STORY_GROUND_Y - GROUND_Y * BACKDROP_SCALE

const ids = {
  far: 'errandr-hero-far',
  mid: 'errandr-hero-mid',
  groundDashes: 'errandr-hero-ground-dashes',
  clip: 'errandr-hero-clip',
}

const sparkles = [
  { id: 's1', x: -58, y: -148, size: 0.7 },
  { id: 's2', x: 48, y: -174, size: 0.9 },
  { id: 's3', x: 66, y: -104, size: 0.6 },
  { id: 's4', x: -70, y: -82, size: 0.55 },
  { id: 's5', x: 8, y: -204, size: 0.65 },
  { id: 's6', x: 0, y: -40, size: 0.5 },
]

const tooltips: Record<Tip, string> = {
  vendor: 'Vendor gets paid the moment you confirm delivery.',
  customer: 'Your bag is handed over at your hostel door.',
  'ninja-wallet': 'The ninja’s payout lands the moment delivery is confirmed.',
  'vendor-wallet': 'The vendor gets paid the moment you confirm delivery.',
}

const stars = [
  { id: 'st1', x: 1.2, y: 20, size: 11, delay: '0s' },
  { id: 'st2', x: 97.9, y: 16, size: 10, delay: '.8s' },
  { id: 'st3', x: 0.9, y: 60, size: 9, delay: '1.4s' },
  { id: 'st4', x: 97.8, y: 56, size: 12, delay: '.35s' },
  { id: 'st5', x: 1.4, y: 89, size: 10, delay: '2s' },
  { id: 'st6', x: 97.4, y: 86, size: 11, delay: '1.1s' },
]

const coins = ref([
  { id: 'c1', side: 'left', top: 35, visible: true, popping: false, delay: '0s' },
  { id: 'c2', side: 'right', top: 38, visible: true, popping: false, delay: '.7s' },
  { id: 'c3', side: 'left', top: 72, visible: true, popping: false, delay: '1.3s' },
  { id: 'c4', side: 'right', top: 75, visible: true, popping: false, delay: '.4s' },
])

const questStages = [
  { key: 'placed', label: 'Order placed', doneAt: 0, jumpAt: 0 },
  { key: 'picked', label: 'Picked up', doneAt: PICKUP_END, jumpAt: 0.23 },
  { key: 'transit', label: 'On the way', doneAt: PICKUP_END, jumpAt: 0.44 },
  { key: 'delivered', label: 'Delivered', doneAt: HANDOVER_END, jumpAt: 0.82 },
]

const t = ref(0)
const playing = ref(false)
const speed = ref(1)
const orderType = ref<OrderType>('food')
const reducedMotion = ref(false)
const deliveries = ref(0)
const xpPoints = ref(34)
const runCounted = ref(false)
const coinsCollected = ref(0)
const rating = ref(0)
const ratedThisRun = ref(false)
const levelUpVisible = ref(false)
const levelUpLevel = ref(7)
const xpFloatVisible = ref(false)
const xpFloatText = ref('')
const xpFloatKey = ref(0)
const ninjaJumping = ref(false)
const ninjaSparkle = ref(false)
const ninjaCooldown = ref(false)
const activeTip = ref<Tip | null>(null)
const searchArea = ref<HTMLElement | null>(null)
onClickOutside(searchArea, () => emit('search-close'))

const timers = new Set<number>()
const later = (fn: () => void, ms: number) => {
  const id = window.setTimeout(() => {
    timers.delete(id)
    fn()
  }, ms)
  timers.add(id)
  return id
}

const current = computed(() => pricing[orderType.value])
const stage = computed<Stage>(() => {
  if (!playing.value && t.value === 0) return 'idle'
  if (t.value < PICKUP_END) return 'pickup'
  if (t.value < RUN_END) return 'running'
  if (t.value < HANDOVER_END) return 'handover'
  return 'delivered'
})

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3)

const level = computed(() => 7 + Math.floor(deliveries.value / 3))
const streakDays = computed(() => 5 + Math.floor(deliveries.value / 3))
const rank = computed(() => Math.max(1, 3 - Math.floor(deliveries.value / 3)))
const xpProgress = computed(() => Math.max(0, Math.min(100, (xpPoints.value / XP_PER_LEVEL) * 100)))

const delivered = computed(() => t.value >= HANDOVER_END)
const runRaw = computed(() => clamp01((t.value - PICKUP_END) / (RUN_END - PICKUP_END)))
const runEase = computed(() => easeInOutCubic(runRaw.value))
const farShift = computed(() => -220 * runEase.value)
const midShift = computed(() => -360 * runEase.value)
const groundShift = computed(() => -600 * runEase.value)
const canteenX = computed(() => 20 - 560 * runEase.value)
const hostelX = computed(() => 980 - 650 * runEase.value)
const customerBob = computed(() => Math.sin((t.value * (DURATION_MS / 1000)) / 1.8 * Math.PI * 2) * 1.7)

const running = computed(() => t.value >= PICKUP_END && t.value < RUN_END)
const runPhase = computed(() => ((t.value * (DURATION_MS / 1000)) / 0.7) * Math.PI * 2)
const bobPhase = computed(() => ((t.value * (DURATION_MS / 1000)) / 0.35) * Math.PI * 2)
const runSwing = computed(() => Math.sin(runPhase.value))
const pickupPose = computed(() => (t.value < PICKUP_END ? easeInOutCubic(clamp01(t.value / 0.12)) : 0))
const handoverPose = computed(() => {
  if (t.value < RUN_END) return 0
  if (t.value < HANDOVER_END) return easeInOutCubic(clamp01((t.value - RUN_END) / (HANDOVER_END - RUN_END)))
  return 1
})

const ninjaFlip = computed(() => (t.value < PICKUP_END ? -1 : 1))
const ninjaBob = computed(() => (running.value ? -2.2 * Math.sin(bobPhase.value) : 0))

const leftThigh = computed(() => (running.value ? 28 * runSwing.value : -3))
const rightThigh = computed(() => (running.value ? -28 * runSwing.value : 3))
const leftShin = computed(() => (running.value ? 28 * Math.max(0, -runSwing.value) : 3))
const rightShin = computed(() => (running.value ? 28 * Math.max(0, runSwing.value) : 3))
const leftUpperArm = computed(() => {
  if (running.value) return -24 * runSwing.value
  if (t.value < RUN_END) return -18 - 34 * pickupPose.value
  return -55 * handoverPose.value
})
const rightUpperArm = computed(() => {
  if (running.value) return 24 * runSwing.value
  if (t.value < RUN_END) return -24 - 28 * pickupPose.value
  return -55 * handoverPose.value
})
const leftForearm = computed(() => (running.value ? 34 * Math.max(0, runSwing.value) : t.value < RUN_END ? -10 - 8 * pickupPose.value : -12 * handoverPose.value))
const rightForearm = computed(() => (running.value ? 34 * Math.max(0, -runSwing.value) : t.value < RUN_END ? -8 - 8 * pickupPose.value : -12 * handoverPose.value))

const bag = computed(() => {
  const onBackX = NINJA_X + ninjaFlip.value * -34
  const onBackY = GROUND_Y + ninjaBob.value - 110
  const vendorHand = { x: 172, y: 316 }
  const ninjaHand = { x: 236, y: 321 }
  const ninjaHandover = { x: 300, y: GROUND_Y - 108 }
  const customerHand = { x: 430, y: GROUND_Y - 82 }

  if (t.value < PICKUP_END) {
    const p = clamp01(t.value / PICKUP_END)
    if (p < 0.45) {
      const e = easeInOutCubic(p / 0.45)
      return { x: lerp(vendorHand.x, ninjaHand.x, e), y: lerp(vendorHand.y, ninjaHand.y, e), rot: lerp(-8, 0, e) }
    }
    const e = easeInOutCubic(clamp01((p - 0.45) / 0.35))
    return { x: lerp(ninjaHand.x, onBackX, e), y: lerp(ninjaHand.y, onBackY, e), rot: lerp(0, -12, e) }
  }

  if (t.value < RUN_END) {
    return { x: onBackX, y: onBackY, rot: 0 }
  }

  if (t.value < HANDOVER_END) {
    const p = clamp01((t.value - RUN_END) / (HANDOVER_END - RUN_END))
    if (p < 0.38) {
      const e = easeInOutCubic(p / 0.38)
      return { x: lerp(onBackX, ninjaHandover.x, e), y: lerp(onBackY, ninjaHandover.y, e), rot: 0 }
    }
    const e = easeInOutCubic(clamp01((p - 0.38) / 0.62))
    return { x: lerp(ninjaHandover.x, customerHand.x, e), y: lerp(ninjaHandover.y, customerHand.y, e), rot: lerp(0, 8, e) }
  }

  return { x: customerHand.x, y: customerHand.y, rot: 8 }
})

const speedOpacity = computed(() => {
  if (!running.value) return 0
  const fadeIn = easeInOutCubic(clamp01((t.value - PICKUP_END) / 0.035))
  const fadeOut = easeInOutCubic(clamp01((RUN_END - t.value) / 0.035))
  return fadeIn * fadeOut
})
const dustA = computed(() => Math.sin(runPhase.value) * 8)
const dustB = computed(() => Math.sin(runPhase.value + 1.1) * 10)
const dustC = computed(() => Math.sin(runPhase.value + 2.2) * 7)

const sceneOpacity = computed(() => {
  if (t.value <= FADE_START) return 1
  return 1 - easeInOutCubic(clamp01((t.value - FADE_START) / (1 - FADE_START)))
})
const sceneInteractive = computed(() => sceneOpacity.value > 0.25)
const sceneVisualStyle = computed(() => ({
  opacity: sceneOpacity.value,
  pointerEvents: sceneInteractive.value ? 'auto' : 'none',
}))

const vendorHotspotActive = computed(() => t.value < 0.36 && sceneInteractive.value)
const customerHotspotActive = computed(() => t.value > 0.55 && sceneInteractive.value)

const bannerEase = computed(() => easeOutCubic(clamp01((t.value - HANDOVER_END) / 0.04)))
const bannerStyle = computed(() => ({
  opacity: bannerEase.value,
  transform: `translate(-50%, ${(1 - bannerEase.value) * -18}px)`,
}))
const walletEase = computed(() => easeOutCubic(clamp01((t.value - (HANDOVER_END + 0.02)) / 0.08)))
const walletStyle = computed(() => ({
  opacity: walletEase.value,
  transform: `translate(-50%, ${(1 - walletEase.value) * 14}px)`,
}))
const walletCountProgress = computed(() => clamp01((t.value - (HANDOVER_END + 0.03)) / (FADE_START - (HANDOVER_END + 0.03))))
const ninjaWalletAmount = computed(() => Math.round(current.value.ninjaAmount * walletCountProgress.value))
const vendorWalletAmount = computed(() => Math.round(current.value.vendorAmount * walletCountProgress.value))

const chipText = computed(() => {
  if (t.value < PICKUP_END) return `Picking up your ${current.value.noun}`
  if (t.value < RUN_END) return 'On the way to your hostel'
  if (t.value < HANDOVER_END) return `Handing over your ${current.value.noun}`
  return 'Your order has arrived'
})

const sceneAriaLabel = computed(() =>
  `Illustrated errand story for ${current.value.label.toLowerCase()}: ${chipText.value}.`
)

const tooltipText = computed(() => (activeTip.value ? tooltips[activeTip.value] : ''))

function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`
}

function setTip(tip: Tip) {
  activeTip.value = tip
}
function clearTip(tip: Tip) {
  if (activeTip.value === tip) activeTip.value = null
}

function floatXp(text: string, duration = 900) {
  xpFloatText.value = text
  xpFloatKey.value += 1
  xpFloatVisible.value = true
  later(() => {
    xpFloatVisible.value = false
  }, duration)
}

function completeDelivery() {
  if (runCounted.value) return
  runCounted.value = true
  const previousLevel = level.value
  deliveries.value += 1
  xpPoints.value += 50
  floatXp('+50 XP', 1300)
  const newLevel = level.value
  if (newLevel > previousLevel) {
    levelUpLevel.value = newLevel
    levelUpVisible.value = true
    xpPoints.value = 0
    later(() => {
      levelUpVisible.value = false
    }, 2600)
  }
}

function startStory() {
  t.value = 0
  runCounted.value = false
  rating.value = 0
  ratedThisRun.value = false
  activeTip.value = null
  playing.value = true
}

function replay() {
  startStory()
}

function togglePlay() {
  if (playing.value) {
    playing.value = false
  } else {
    if (t.value >= 1) startStory()
    else playing.value = true
  }
}

function startGroupOrder() {
  emit('group-order')
}

function onQueryInput(event: Event) {
  emit('update:query', (event.target as HTMLInputElement).value)
  emit('search-input')
}

function submitSearch() {
  emit('search-submit')
}

function cleanName(name?: string) {
  return String(name || 'Store').replace(/\s*\(demo\)\s*/i, '').trim()
}

function onScrub(event: Event) {
  const target = event.target as HTMLInputElement
  playing.value = false
  t.value = clamp01(Number(target.value))
  runCounted.value = t.value >= HANDOVER_END
  activeTip.value = null
}

function jumpTo(stage: (typeof questStages)[number]) {
  playing.value = false
  t.value = stage.jumpAt
  runCounted.value = stage.jumpAt >= HANDOVER_END
  activeTip.value = null
}

function punchNinja() {
  if (ninjaCooldown.value) return
  ninjaCooldown.value = true
  ninjaJumping.value = true
  ninjaSparkle.value = true
  xpPoints.value += 5
  floatXp('+5 XP', 750)
  later(() => {
    ninjaJumping.value = false
    ninjaSparkle.value = false
  }, 430)
  later(() => {
    ninjaCooldown.value = false
  }, 650)
}

function rate(star: number) {
  rating.value = star
  if (!ratedThisRun.value) {
    ratedThisRun.value = true
    xpPoints.value += 10
    floatXp('+10 XP', 900)
  }
}

function collectCoin(coin: (typeof coins.value)[number]) {
  if (!coin.visible || coin.popping) return
  coin.popping = true
  coinsCollected.value += 1
  xpPoints.value += 2
  floatXp('+2 XP', 600)
  later(() => {
    coin.visible = false
    coin.popping = false
  }, 240)
  later(() => {
    coin.visible = true
  }, 3000)
}

let rafId = 0
let lastFrame = 0
function frame(now: number) {
  if (!lastFrame) lastFrame = now
  const delta = Math.min(100, now - lastFrame)
  lastFrame = now
  if (playing.value) {
    const next = t.value + (delta / DURATION_MS) * speed.value
    if (next >= 1) {
      if (t.value < HANDOVER_END) completeDelivery()
      t.value = 0
      runCounted.value = false
      rating.value = 0
      ratedThisRun.value = false
    } else {
      t.value = next
      if (t.value >= HANDOVER_END && !runCounted.value) completeDelivery()
    }
  }
  rafId = window.requestAnimationFrame(frame)
}

onMounted(() => {
  reducedMotion.value = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
  if (reducedMotion.value) {
    t.value = FADE_START
    playing.value = false
  } else {
    playing.value = true
  }
  rafId = window.requestAnimationFrame(frame)
})

onBeforeUnmount(() => {
  window.cancelAnimationFrame(rafId)
  timers.forEach((id) => window.clearTimeout(id))
  timers.clear()
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap');

.errandr-wrap {
  background: transparent;
  padding: 0;
}

.errandr-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: none;
  min-height: calc(100svh - 84px);
  height: auto;
  margin: 0 auto;
  padding: 20px max(32px, calc((100vw - 1440px) / 2 + 32px));
  padding-bottom: 16px;
  box-sizing: border-box;
  overflow: visible;
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  color: #1C1511;
  background: transparent;
}

/* The Christmas page shell removes the 84px nav offset. Add it back inside the hero. */
:global(.landing.is-christmas .errandr-hero) {
  min-height: 100svh;
  padding-top: 104px;
}

.errandr-hero *,
.errandr-hero *::before,
.errandr-hero *::after {
  box-sizing: border-box;
}

.errandr-hero button,
.errandr-hero input {
  font-family: inherit;
}

.errandr-hero button:focus-visible,
.errandr-hero input:focus-visible,
.errandr-hero a:focus-visible {
  outline: 3px solid #1C1511;
  outline-offset: 2px;
}

.bg-layer {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.star-field {
  position: absolute;
  inset: 0;
}

.star {
  position: absolute;
  display: block;
  color: #F6C77E;
  animation: star-twinkle 2.7s ease-in-out infinite;
}

.star svg {
  display: block;
  width: 100%;
  height: 100%;
}

.coin-field {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

.coin {
  position: absolute;
  width: 26px;
  height: 26px;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  pointer-events: auto;
  border-radius: 50%;
}

.coin-art {
  display: block;
  width: 100%;
  height: 100%;
  animation: coin-bob 2.8s ease-in-out infinite;
}

.coin-left {
  left: 4px;
}

.coin-right {
  right: 4px;
}

.coin svg {
  display: block;
  width: 100%;
  height: 100%;
}

.coin.popping .coin-art {
  animation: coin-pop 0.24s ease-out forwards;
}

.hud-top {
  position: relative;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 40px;
  gap: 16px;
}

.hud-left {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.level-badge {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  border-radius: 12px;
  border: 1px solid #C4521F;
  background: #FF5B18;
  color: #FFFFFF;
  font-size: 19px;
  font-weight: 700;
  line-height: 1;
}

.hud-copy {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.hud-level-label {
  color: #1C1511;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

.xp-track {
  width: 180px;
  height: 12px;
  overflow: hidden;
  border: 1px solid #D9C4AA;
  border-radius: 999px;
  background: #E6D8C8;
}

.xp-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: #FF5B18;
}

.coin-counter {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid #E6D8C8;
  border-radius: 999px;
  background: #FFF8F1;
  color: #1C1511;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}

.mini-coin {
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
}

.xp-float {
  position: absolute;
  left: 214px;
  top: -4px;
  color: #1B7F4B;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  pointer-events: none;
  animation: xp-rise 0.95s ease-out forwards;
}

.hud-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 1px solid #E6D8C8;
  border-radius: 999px;
  background: #FFF8F1;
  color: #5A4D45;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

.chip svg {
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
}

.hero-main {
  position: relative;
  z-index: 2;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  min-height: 0;
  height: auto;
  margin-top: 16px;
}

.copy-col {
  width: 520px;
  min-width: 0;
  padding-top: 0;
}

.carousel-copy {
  display: grid;
  width: 100%;
}

.carousel-slide {
  grid-area: 1 / 1;
  min-width: 0;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

.carousel-slide.active {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  animation: carousel-in 0.45s ease-out both;
}

.eyebrow {
  margin: 0 0 14px;
  color: #B94E22;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.2;
}

.carousel-headline {
  margin: 0 0 18px;
  color: #1C1511;
  font-family: 'Fraunces', Georgia, serif;
  font-size: clamp(40px, 3.8vw, 54px);
  font-weight: 600;
  line-height: 1.02;
}

.carousel-headline .line {
  display: block;
}

.carousel-headline .highlight {
  color: #B94E22;
}

.lede {
  max-width: 100%;
  margin: 0 0 16px;
  color: #5A4D45;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.45;
}

.search-wrap {
  position: relative;
  width: 100%;
  max-width: 520px;
  margin-bottom: 14px;
}

.search-form {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 48px;
  padding: 4px 4px 4px 12px;
  border: 1px solid #E6D8C8;
  border-radius: 14px;
  background: #FFF8F1;
}

.search-icon {
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  color: #B94E22;
}

.search-input {
  flex: 1;
  min-width: 0;
  height: 38px;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #1C1511;
  font-size: 13px;
  font-weight: 600;
}

.search-input::placeholder {
  color: #8E7A65;
}

.search-submit {
  flex: none;
  height: 38px;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  background: #B94E22;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
}

.search-submit:hover {
  background: #C4521F;
}

.suggestions {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 6px);
  z-index: 30;
  max-height: 326px;
  overflow-y: auto;
  padding: 6px;
  border: 1px solid #E6D8C8;
  border-radius: 14px;
  background: #FFF8F1;
}

.sug-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px;
  border-radius: 10px;
  color: #1C1511;
  text-decoration: none;
}

.sug-item:hover,
.sug-item:focus-visible {
  background: #F3E7D9;
}

.sug-logo {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  overflow: hidden;
  border-radius: 10px;
  background: #FFE7D4;
  color: #B94E22;
  font-size: 12px;
  font-weight: 700;
}

.sug-logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sug-text {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.sug-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 700;
}

.sug-meta {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #5A4D45;
  font-size: 10px;
  font-weight: 600;
}

.sug-dot.is-open {
  color: #1B7F4B;
}

.sug-dot.is-closed {
  color: #B94E22;
}

.sug-arrow {
  width: 15px;
  height: 15px;
  flex: 0 0 15px;
  color: #8E7A65;
}

.sug-state {
  margin: 0;
  padding: 10px;
  color: #5A4D45;
  font-size: 11px;
  font-weight: 600;
}

.sug-all {
  display: block;
  margin-top: 4px;
  padding: 9px 10px;
  border-top: 1px solid #E6D8C8;
  color: #B94E22;
  font-size: 11px;
  font-weight: 700;
  text-decoration: none;
}

.sug-all:hover {
  color: #1C1511;
}

.playbook {
  display: grid;
  width: 100%;
  max-width: 520px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.play {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 56px;
  padding: 8px 10px;
  border: 1px solid #E6D8C8;
  border-radius: 15px;
  background: #FFF8F1;
  color: #1C1511;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}

.play:hover {
  border-color: #B94E22;
}

.play-primary {
  border-color: #B94E22;
  background: #B94E22;
  color: #FFFFFF;
}

.play-primary:hover {
  border-color: #C4521F;
  background: #C4521F;
}

.play-icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  border-radius: 10px;
  background: #FFE7D4;
  color: #B94E22;
}

.play-primary .play-icon {
  background: #FFF8F1;
  color: #B94E22;
}

.play-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.play-copy strong {
  font-size: 12px;
  font-weight: 700;
  line-height: 1.15;
}

.play-copy small {
  color: #5A4D45;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.2;
}

.play-primary .play-copy small {
  color: #FFE7D4;
}

.scene-col {
  width: clamp(380px, 60vh, 600px);
  flex: 0 0 auto;
}

.scene-card {
  position: relative;
  width: 100%;
  height: auto;
  aspect-ratio: 600 / 560;
  overflow: hidden;
  border: 1px solid #E6D8C8;
  border-radius: 32px;
  background: #FFF1E2;
}

.scene-visual {
  position: absolute;
  inset: 0;
}

.scene-svg {
  display: block;
  width: 100%;
  height: 100%;
}

.scene-chip {
  position: absolute;
  left: 16px;
  top: 16px;
  z-index: 7;
  max-width: calc(100% - 180px);
  padding: 7px 12px;
  border: 1px solid #E6D8C8;
  border-radius: 999px;
  background: #FFF8F1;
  color: #1C1511;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.delivery-banner {
  position: absolute;
  left: 50%;
  top: 14px;
  z-index: 5;
  padding: 8px 16px;
  border-radius: 12px;
  background: #1B7F4B;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  pointer-events: none;
}

.wallet-row {
  position: absolute;
  left: 50%;
  bottom: 78px;
  z-index: 4;
  display: flex;
  gap: 10px;
  pointer-events: auto;
}

.wallet-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 146px;
  padding: 10px 12px;
  border: 1px solid #E6D8C8;
  border-radius: 14px;
  background: #FFF8F1;
  color: #1C1511;
  text-align: left;
  cursor: help;
}

.wallet-card:disabled {
  pointer-events: none;
}

.wallet-title {
  color: #5A4D45;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.2;
}

.wallet-amount {
  color: #1B7F4B;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.2;
}

.rating-row {
  position: absolute;
  left: 50%;
  bottom: 14px;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border: 1px solid #E6D8C8;
  border-radius: 999px;
  background: #FFF8F1;
  color: #1C1511;
  transform: translateX(-50%);
  white-space: nowrap;
}

.rating-caption {
  color: #5A4D45;
  font-size: 11px;
  font-weight: 700;
}

.rating-stars {
  display: flex;
  align-items: center;
  gap: 1px;
}

.star-btn {
  display: grid;
  place-items: center;
  width: 21px;
  height: 21px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #8E7A65;
  cursor: pointer;
}

.star-btn svg {
  width: 17px;
  height: 17px;
}

.star-btn.active {
  color: #B94E22;
}

.rating-thanks {
  color: #1B7F4B;
  font-size: 10px;
  font-weight: 700;
}

.hotspot {
  position: absolute;
  z-index: 3;
  padding: 0;
  border: 0;
  border-radius: 18px;
  background: transparent;
  cursor: help;
}

.hotspot:disabled {
  pointer-events: none;
}

.vendor-hotspot {
  left: 2%;
  top: 28%;
  width: 29%;
  height: 48%;
}

.customer-hotspot {
  right: 0;
  top: 28%;
  width: 30%;
  height: 48%;
}

.ninja-hotspot {
  left: 36%;
  top: 42%;
  width: 25%;
  height: 44%;
  cursor: pointer;
}

.scene-tooltip {
  position: absolute;
  z-index: 9;
  max-width: 190px;
  padding: 8px 10px;
  border-radius: 10px;
  background: #1C1511;
  color: #FFF8F1;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.35;
  pointer-events: none;
}

.tip-vendor {
  left: 18px;
  top: 134px;
}

.tip-customer {
  right: 18px;
  top: 142px;
}

.tip-ninja-wallet,
.tip-vendor-wallet {
  left: 50%;
  bottom: 150px;
  transform: translateX(-50%);
}

.controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  width: 100%;
  min-height: 56px;
  height: auto;
  margin-top: 8px;
}

.control-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  padding: 0 12px;
  border: 1px solid #E6D8C8;
  border-radius: 12px;
  background: #FFF8F1;
  color: #1C1511;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
}

.control-btn svg {
  width: 15px;
  height: 15px;
}

.primary-control {
  background: #1C1511;
  color: #FFF8F1;
  border-color: #1C1511;
}

.speed-group {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border: 1px solid #E6D8C8;
  border-radius: 12px;
  background: #FFF8F1;
}

.speed-btn {
  height: 30px;
  padding: 0 7px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #5A4D45;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.speed-btn.active {
  background: #B94E22;
  color: #FFFFFF;
}

.scrubber {
  flex: 1;
  min-width: 120px;
  height: 26px;
  margin: 0;
  accent-color: #FF5B18;
  cursor: pointer;
}

.quest-tracker {
  position: relative;
  z-index: 3;
  width: 470px;
  margin-top: 10px;
  padding: 12px 18px 10px;
  border: 1px solid #E6D8C8;
  border-radius: 18px;
  background: #FFF8F1;
}

.quest-nodes-wrap {
  position: relative;
}

.quest-rail {
  position: absolute;
  left: 12.5%;
  right: 12.5%;
  top: 11px;
  height: 3px;
  border-radius: 999px;
  background: #E6D8C8;
}

.quest-seg {
  position: absolute;
  top: 0;
  width: 33.333%;
  height: 3px;
  background: #E6D8C8;
}

.quest-seg.done {
  background: #FF5B18;
}

.quest-nodes {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}

.quest-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #5A4D45;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.2;
  cursor: pointer;
}

.quest-node.done {
  color: #1C1511;
}

.quest-dot {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 1px solid #D9C4AA;
  border-radius: 50%;
  background: #FFF8F1;
  color: #5A4D45;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
}

.quest-node.done .quest-dot {
  border-color: #FF5B18;
  background: #FF5B18;
  color: #FFFFFF;
}

.quest-dot svg {
  width: 15px;
  height: 15px;
}

.quest-label {
  white-space: nowrap;
}

.level-up-banner {
  position: absolute;
  left: 50%;
  top: 18px;
  z-index: 8;
  transform: translateX(-50%);
  padding: 7px 14px;
  border: 2px solid #1B7F4B;
  border-radius: 999px;
  background: #FFF8F1;
  color: #1B7F4B;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  animation: level-up-in 0.3s ease-out both;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@keyframes carousel-in {
  0% { opacity: 0; transform: translateY(5px); }
  100% { opacity: 1; transform: translateY(0); }
}

@keyframes cloud-drift {
  0% { transform: translateX(-10px); }
  100% { transform: translateX(12px); }
}

.cloud-layer {
  animation: cloud-drift 16s ease-in-out infinite alternate;
}

@keyframes star-twinkle {
  0%, 100% { opacity: 0.32; transform: scale(0.88); }
  50% { opacity: 1; transform: scale(1.08); }
}

@keyframes coin-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

@keyframes coin-pop {
  0% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1.65); opacity: 0; }
}

@keyframes xp-rise {
  0% { opacity: 0; transform: translateY(6px); }
  20% { opacity: 1; }
  100% { opacity: 0; transform: translateY(-18px); }
}

@keyframes level-up-in {
  0% { opacity: 0; transform: translate(-50%, -10px) scale(0.94); }
  100% { opacity: 1; transform: translate(-50%, 0) scale(1); }
}

@keyframes ninja-jump {
  0%, 100% { transform: translateY(0); }
  45% { transform: translateY(-26px); }
}

.ninja-jump.is-jumping {
  animation: ninja-jump 0.43s ease-out;
}

.sparkle {
  transform-origin: center;
  animation: sparkle-burst 0.42s ease-out both;
}

@keyframes sparkle-burst {
  0% { opacity: 0; transform: scale(0.4); }
  40% { opacity: 1; }
  100% { opacity: 0; transform: scale(1.15); }
}

@media (max-width: 1180px) and (min-width: 901px) {
  .errandr-hero {
    height: auto;
    padding: 18px 32px 24px;
  }

  .hero-main {
    height: auto;
    gap: 24px;
    align-items: flex-start;
  }

  .copy-col {
    width: 42%;
    padding-top: 0;
  }

  .copy-col h1 {
    font-size: 48px;
  }

  .lede {
    font-size: 15px;
  }

  .scene-col {
    width: min(56%, 54vh);
    flex: 0 0 min(56%, 54vh);
  }

  .scene-card {
    width: 100%;
    height: auto;
    aspect-ratio: 600 / 560;
  }

  .delivery-banner {
    top: 42px;
  }

  .controls {
    width: 100%;
    height: auto;
    min-height: 56px;
    flex-wrap: wrap;
    row-gap: 8px;
  }

  .scrubber {
    flex: 1 1 180px;
  }

  .quest-tracker {
    position: static;
    width: 100%;
    margin-top: 18px;
  }
}

@media (max-height: 800px) {
  .carousel-headline {
    font-size: 36px;
    line-height: 1.02;
  }

  .carousel-eyebrow {
    font-size: 11px;
  }

  .carousel-lede {
    font-size: 14px;
    line-height: 1.4;
  }

  .control-btn span {
    display: none;
  }

  .control-btn {
    padding: 0 10px;
  }

  .scrubber {
    flex-basis: 80px;
  }
}

@media (min-width: 901px) and (max-width: 1180px) {
  .carousel-headline {
    font-size: 32px;
  }

  .carousel-eyebrow {
    font-size: 10px;
  }

  .carousel-lede {
    font-size: 13px;
  }
}

@media (max-width: 900px) {
  .errandr-hero {
    height: auto;
    padding: 16px;
  }

  .coin-field {
    display: none;
  }

  .hud-top {
    height: auto;
    min-height: 40px;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 10px;
  }

  .hud-left {
    flex-wrap: wrap;
    gap: 8px 10px;
  }

  .hud-copy {
    gap: 5px;
  }

  .xp-track {
    width: 150px;
  }

  .hud-level-label {
    font-size: 11px;
  }

  .hud-right {
    justify-content: flex-start;
  }

  .hero-main {
    flex-direction: column;
    height: auto;
    margin-top: 16px;
    gap: 22px;
  }

  .copy-col {
    width: 100%;
    padding-top: 0;
  }

  .carousel-headline {
    font-size: 36px;
  }

  .lede {
    max-width: none;
    font-size: 15px;
  }

  .scene-col {
    width: 100%;
    flex: 0 0 auto;
  }

  .scene-card {
    width: 100%;
    height: auto;
    aspect-ratio: 600 / 560;
  }

  .scene-chip {
    left: 10px;
    top: 10px;
    max-width: calc(100% - 130px);
    padding: 6px 10px;
    font-size: 10px;
  }

  .delivery-banner {
    top: 42px;
    padding: 6px 12px;
    font-size: 10px;
  }

  .wallet-row {
    bottom: 62px;
    gap: 6px;
  }

  .wallet-card {
    min-width: 0;
    padding: 8px 10px;
  }

  .wallet-title {
    font-size: 9px;
  }

  .wallet-amount {
    font-size: 12px;
  }

  .rating-row {
    bottom: 8px;
    max-width: calc(100% - 20px);
    gap: 5px;
    padding: 5px 9px;
  }

  .rating-caption {
    font-size: 9px;
  }

  .rating-thanks {
    font-size: 9px;
  }

  .star-btn {
    width: 18px;
    height: 18px;
  }

  .star-btn svg {
    width: 14px;
    height: 14px;
  }

  .controls {
    width: 100%;
    height: auto;
    min-height: 56px;
    flex-wrap: wrap;
    row-gap: 8px;
  }

  .scrubber {
    flex: 1 1 160px;
  }

  .quest-tracker {
    position: static;
    width: 100%;
    margin-top: 18px;
    padding: 12px 10px 10px;
  }

  .quest-node {
    font-size: 9px;
  }

  .quest-label {
    white-space: normal;
    text-align: center;
  }

  .level-up-banner {
    top: 12px;
    font-size: 11px;
  }

  .tip-vendor,
  .tip-customer,
  .tip-ninja-wallet,
  .tip-vendor-wallet {
    left: 50%;
    right: auto;
    top: auto;
    bottom: 132px;
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .star,
  .cloud-layer,
  .carousel-slide.active,
  .coin-art,
  .coin.popping .coin-art,
  .xp-float,
  .level-up-banner,
  .ninja-jump.is-jumping,
  .sparkle {
    animation: none !important;
  }
}

/* ── Full-screen animated hero layer ───────────────────────────────────────── */
.errandr-hero {
  overflow: hidden;
}

.bg-layer {
  z-index: 1;
}

.coin-field {
  z-index: 2;
}

.hud-top {
  z-index: 6;
}

.hero-main {
  position: static;
  z-index: auto;
  display: flex;
  flex: 1;
  flex-direction: row;
  align-items: flex-start;
  justify-content: center;
  gap: 0;
  min-height: 0;
  height: auto;
  margin-top: 16px;
  padding-top: 4px;
}

.copy-col {
  position: relative;
  z-index: 3;
  width: min(900px, 100%);
  margin: 0 auto;
  padding-top: 0;
  text-align: center;
}

.eyebrow,
.carousel-headline,
.lede {
  text-align: center;
}

.lede {
  margin-left: auto;
  margin-right: auto;
}

.search-wrap {
  max-width: 600px;
  margin: 0 auto 14px;
}

.playbook {
  max-width: 880px;
  margin: 0 auto;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.scene-col {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: auto;
  height: auto;
  flex: none;
}

.scene-card {
  position: absolute;
  inset: 0;
  width: auto;
  height: auto;
  aspect-ratio: auto;
  border: 0;
  border-radius: 0;
  background: #FFF1E2;
}

.scene-svg {
  pointer-events: none;
}

.scene-chip {
  left: max(32px, calc((100vw - 1440px) / 2 + 32px));
  top: auto;
  bottom: 102px;
  z-index: 7;
}

.quest-tracker {
  position: absolute;
  left: max(32px, calc((100vw - 1440px) / 2 + 32px));
  bottom: 16px;
  z-index: 4;
  width: 340px;
  margin-top: 0;
}

.controls {
  position: absolute;
  right: max(32px, calc((100vw - 1440px) / 2 + 32px));
  bottom: 16px;
  z-index: 4;
  width: min(520px, calc(100% - 64px));
  margin-top: 0;
  justify-content: flex-end;
}

.delivery-banner {
  top: auto;
  bottom: 218px;
}

.wallet-row {
  bottom: 156px;
}

.rating-row {
  bottom: 100px;
}

.vendor-hotspot {
  left: 28%;
  top: 57%;
  width: 19%;
  height: 36%;
}

.customer-hotspot {
  left: 54%;
  top: 57%;
  width: 19%;
  height: 36%;
}

.ninja-hotspot {
  left: 39%;
  top: 55%;
  width: 18%;
  height: 38%;
}

.tip-vendor {
  left: 28%;
  top: auto;
  bottom: 250px;
}

.tip-customer {
  right: auto;
  left: 54%;
  top: auto;
  bottom: 250px;
}

.tip-ninja-wallet,
.tip-vendor-wallet {
  left: 50%;
  bottom: 260px;
}

@media (min-width: 901px) and (max-width: 1180px) {
  .quest-tracker {
    width: 320px;
  }

  .controls {
    width: 420px;
  }
}

@media (max-width: 900px) {
  .hero-main {
    flex-direction: row;
  }

  .copy-col {
    width: 100%;
  }

  .search-wrap {
    max-width: 520px;
  }

  .playbook {
    max-width: 520px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .controls {
    display: none;
  }

  .quest-tracker {
    left: 16px;
    right: 16px;
    bottom: 16px;
    width: auto;
  }

  .scene-chip {
    display: none;
  }

  .tip-vendor,
  .tip-customer,
  .tip-ninja-wallet,
  .tip-vendor-wallet {
    left: 50%;
    right: auto;
    top: auto;
    bottom: 200px;
    transform: translateX(-50%);
  }
}

@media (max-width: 900px) {
  .scene-story {
    transform: translate(480px, 662px) scale(0.5);
  }

  .hotspot {
    display: none;
  }
}
</style>
