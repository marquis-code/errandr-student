<template>
  <section class="errandr-wrap">
    <div class="errandr-hero">
      <!-- Decorative stars sit on the page's dotted backdrop. -->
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

        </div>

        <!-- Scene column -->
        <div class="scene-col">
          <div ref="sceneCardEl" class="scene-card" :class="[`scene-order-${pickupPoint.orderType}`, `scene-stage-${stage}`]" :style="sceneThemeStyle" :data-stage="stage">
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

                  <radialGradient id="errandr-hero-pickup-glow">
                    <stop offset="0" stop-color="var(--scene-accent, #FF5B18)" stop-opacity=".18" />
                    <stop offset=".62" stop-color="var(--scene-accent, #FF5B18)" stop-opacity=".05" />
                    <stop offset="1" stop-color="var(--scene-accent, #FF5B18)" stop-opacity="0" />
                  </radialGradient>
                  <radialGradient id="errandr-hero-destination-glow">
                    <stop offset="0" stop-color="var(--scene-destination-accent, #3B6CE0)" stop-opacity=".18" />
                    <stop offset=".62" stop-color="var(--scene-destination-accent, #3B6CE0)" stop-opacity=".05" />
                    <stop offset="1" stop-color="var(--scene-destination-accent, #3B6CE0)" stop-opacity="0" />
                  </radialGradient>

                  <g :id="ids.far">
                    <g fill="#FFF8F1">
                      <ellipse cx="64" cy="96" rx="32" ry="12" />
                      <ellipse cx="88" cy="84" rx="22" ry="15" />
                      <ellipse cx="510" cy="116" rx="34" ry="12" />
                      <ellipse cx="486" cy="104" rx="20" ry="14" />
                    </g>
                    <g fill="var(--scene-far, #F4DFC9)">
                      <rect x="18" y="252" width="216" height="184" rx="6" />
                      <rect x="10" y="238" width="232" height="18" rx="4" fill="var(--scene-roof, #EED1B2)" />
                    </g>
                    <g fill="var(--scene-window, #E7C6A7)">
                      <rect x="36" y="270" width="16" height="166" />
                      <rect x="74" y="270" width="16" height="166" />
                      <rect x="112" y="270" width="16" height="166" />
                      <rect x="150" y="270" width="16" height="166" />
                      <rect x="188" y="270" width="16" height="166" />
                    </g>
                    <rect x="54" y="286" width="148" height="58" rx="5" fill="#FFF8F1" opacity=".74" />
                    <g>
                      <rect x="314" y="178" width="66" height="258" fill="var(--scene-far, #F4DFC9)" />
                      <rect x="304" y="162" width="86" height="20" rx="4" fill="var(--scene-roof, #EED1B2)" />
                      <circle cx="347" cy="200" r="18" fill="#FFF8F1" stroke="#E6D8C8" stroke-width="4" />
                      <path d="M347 188v12l9 6" fill="none" stroke="#5A4D45" stroke-width="3" stroke-linecap="round" />
                      <rect x="340" y="240" width="14" height="60" fill="var(--scene-window, #E7C6A7)" />
                    </g>
                    <g>
                      <rect x="432" y="264" width="156" height="172" rx="5" fill="var(--scene-far, #F4DFC9)" />
                      <rect x="424" y="248" width="172" height="18" rx="4" fill="var(--scene-roof, #EED1B2)" />
                      <rect x="454" y="286" width="30" height="28" fill="#FFF8F1" opacity=".72" />
                      <rect x="506" y="286" width="30" height="28" fill="#FFF8F1" opacity=".72" />
                      <rect x="454" y="338" width="30" height="28" fill="#FFF8F1" opacity=".72" />
                      <rect x="506" y="338" width="30" height="28" fill="#FFF8F1" opacity=".72" />
                    </g>
                  </g>

                  <g :id="ids.mid">
                    <g>
                      <rect x="48" y="356" width="10" height="80" rx="4" fill="#B67A48" />
                      <circle cx="53" cy="332" r="34" fill="var(--scene-leaf, #8FAF7A)" />
                      <circle cx="31" cy="350" r="22" fill="var(--scene-leaf, #8FAF7A)" />
                      <circle cx="78" cy="348" r="22" fill="var(--scene-leaf-dark, #7EA66B)" />
                    </g>
                    <g>
                      <rect x="238" y="350" width="10" height="86" rx="4" fill="#B67A48" />
                      <circle cx="243" cy="326" r="32" fill="var(--scene-leaf, #8FAF7A)" />
                      <circle cx="222" cy="346" r="20" fill="var(--scene-leaf-dark, #7EA66B)" />
                      <circle cx="268" cy="344" r="21" fill="var(--scene-leaf, #8FAF7A)" />
                    </g>
                    <g>
                      <rect x="484" y="356" width="10" height="80" rx="4" fill="#B67A48" />
                      <circle cx="489" cy="332" r="34" fill="var(--scene-leaf, #8FAF7A)" />
                      <circle cx="467" cy="350" r="22" fill="var(--scene-leaf-dark, #7EA66B)" />
                      <circle cx="514" cy="348" r="22" fill="var(--scene-leaf, #8FAF7A)" />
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
                    <rect x="24" y="490" width="70" height="7" rx="3.5" fill="var(--scene-ground-line, #DFB78B)" />
                    <rect x="144" y="490" width="70" height="7" rx="3.5" fill="var(--scene-ground-line, #DFB78B)" />
                    <rect x="264" y="490" width="70" height="7" rx="3.5" fill="var(--scene-ground-line, #DFB78B)" />
                    <rect x="384" y="490" width="70" height="7" rx="3.5" fill="var(--scene-ground-line, #DFB78B)" />
                    <rect x="504" y="490" width="70" height="7" rx="3.5" fill="var(--scene-ground-line, #DFB78B)" />
                  </g>
                </defs>

                <g :clip-path="`url(#${ids.clip})`">
                  <rect width="1440" height="900" fill="var(--scene-sky, #FFF1E2)" />

                  <!-- open sky and clouds -->
                  <g class="cloud-layer" fill="var(--scene-cloud, #FFF8F1)" opacity=".92" aria-hidden="true">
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
                    <rect x="0" y="436" width="1800" height="124" fill="var(--scene-ground, #F6E2C8)" />
                    <rect x="0" y="436" width="1800" height="5" fill="var(--scene-ground-edge, #E9C9A6)" />
                    <g :transform="`translate(${groundShift} 0)`">
                      <use :href="`#${ids.groundDashes}`" />
                      <use :href="`#${ids.groundDashes}`" x="600" />
                      <use :href="`#${ids.groundDashes}`" x="1200" />
                    </g>
                    <line x1="0" y1="449" x2="1800" y2="449" stroke="var(--scene-ground-line, #DFB78B)" stroke-width="5" stroke-dasharray="70 50" opacity=".8" />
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

                  <!-- Human figures adapted from Humaaans by Pablo Stanley (CC0) -->
                  <!-- pickup point: scrolls away during the run -->
                  <g :transform="`translate(${pickupX} 0)`">
                    <ellipse cx="100" cy="338" rx="180" ry="168" fill="url(#errandr-hero-pickup-glow)" />
                    <rect x="18" y="224" width="10" height="212" fill="#A8673B" />
                    <rect x="172" y="224" width="10" height="212" fill="#A8673B" />
                    <path d="M0 198 200 198 214 224 -14 224Z" fill="#FFF8F1" />
                    <path d="M0 198 28 198 20 224 -14 224Z" fill="var(--scene-accent, #FF5B18)" />
                    <path d="M56 198 84 198 76 224 48 224Z" fill="var(--scene-accent, #FF5B18)" />
                    <path d="M112 198 140 198 132 224 104 224Z" fill="var(--scene-accent, #FF5B18)" />
                    <path d="M168 198 196 198 188 224 160 224Z" fill="var(--scene-accent, #FF5B18)" />
                    <rect x="42" y="168" width="126" height="28" rx="6" fill="#FFF8F1" stroke="var(--scene-accent, #E6D8C8)" />
                    <text x="105" y="187" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="700" fill="#1C1511">{{ pickupPoint.sign }}</text>

                    <!-- pickup environment token -->
                    <g class="scene-emblem pickup-emblem" :transform="`translate(105 128)`">
                      <g class="scene-emblem-bob">
                        <circle cx="2" cy="3" r="27" fill="#000" opacity=".08" />
                        <circle r="27" fill="#FFF8F1" stroke-width="3" class="scene-emblem-ring" />
                        <g transform="translate(-15 -15)">
                          <component :is="pickupLook.icon" width="30" height="30" :stroke-width="2.4" class="scene-emblem-icon" aria-hidden="true" />
                        </g>
                      </g>
                    </g>

                    <!-- vendor at the counter (Humaaans, CC0) -->
                    <image href="/humaaans/vendor.svg" x="27.5" y="220" width="171" height="216" />
                    <g fill="#FFF8F1" stroke="#E6D8C8" stroke-width="2">
                      <circle cx="62" cy="316" r="10" />
                      <circle cx="77" cy="300" r="7" />
                      <circle cx="52" cy="298" r="6" />
                    </g>
                    <rect x="10" y="336" width="180" height="100" rx="8" fill="#E7C59E" />
                    <rect x="10" y="336" width="180" height="14" rx="7" fill="#D6A97A" />
                  </g>

                  <!-- campus drop-off building: scrolls in and stops at the end -->
                  <g :transform="`translate(${dropoffX} 0)`">
                    <ellipse cx="132" cy="328" rx="210" ry="188" fill="url(#errandr-hero-destination-glow)" />
                    <rect x="10" y="214" width="244" height="222" rx="6" fill="#F8E9D8" />
                    <rect x="4" y="202" width="256" height="16" rx="4" fill="var(--scene-roof, #EED1B2)" />
                    <rect x="67" y="228" width="130" height="26" rx="6" fill="#FFF8F1" stroke="var(--scene-destination-accent, #E6D8C8)" />
                    <text x="132" y="246" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" fill="#1C1511">{{ destination.sign }}</text>

                    <!-- destination environment token -->
                    <g class="scene-emblem destination-emblem" :transform="`translate(132 170)`">
                      <g class="scene-emblem-bob">
                        <circle cx="2" cy="3" r="27" fill="#000" opacity=".08" />
                        <circle r="27" fill="#FFF8F1" stroke-width="3" class="scene-emblem-ring" />
                        <g transform="translate(-15 -15)">
                          <component :is="destinationLook.icon" width="30" height="30" :stroke-width="2.4" class="scene-emblem-icon" aria-hidden="true" />
                        </g>
                      </g>
                    </g>
                    <rect x="36" y="282" width="40" height="36" rx="4" fill="#FFF8F1" stroke="#E6D8C8" />
                    <rect x="188" y="282" width="40" height="36" rx="4" fill="#FFF8F1" stroke="#E6D8C8" />
                    <rect x="98" y="256" width="74" height="180" rx="6" fill="#B67A48" />
                    <rect x="106" y="266" width="58" height="160" rx="3" fill="#A3663D" />
                    <!-- recipient at the campus drop-off (Humaaans, CC0) -->
                    <g :transform="`translate(0 ${customerBob})`">
                      <g transform="translate(260 0) scale(-1 1)">
                        <image href="/humaaans/customer.svg" x="50" y="234" width="160" height="202" />
                      </g>
                    </g>
                  </g>

                  <!-- Ninja: Humaaans figure with run-cycle frames -->
                  <g class="ninja-jump" :class="{ 'is-jumping': ninjaJumping }">
                    <g v-if="ninjaSparkle" class="ninja-sparkles" :transform="`translate(${NINJA_X} 300)`" aria-hidden="true">
                      <g v-for="sp in sparkles" :key="sp.id" :transform="`translate(${sp.x} ${sp.y}) scale(${sp.size})`">
                        <path d="M0 -10 2.6 -2.6 10 0 2.6 2.6 0 10 -2.6 2.6 -10 0 -2.6 -2.6Z" fill="#F6C77E" class="sparkle" />
                      </g>
                    </g>

                    <g :transform="`translate(${NINJA_X} ${GROUND_Y + ninjaBob}) scale(${ninjaFlip} 1)`">
                      <image :href="ninjaImageHref" x="-85.5" y="-216" width="171" height="216" />
                    </g>
                  </g>

                  <!-- Kraft bag: handles the pickup, back carry and handoff -->
                  <g :transform="`translate(${bag.x} ${bag.y}) rotate(${bag.rot})`">
                    <path d="M-13 -25C-13 -43 13 -43 13 -25" fill="none" stroke="#B67A48" stroke-width="4" stroke-linecap="round" />
                    <rect x="-21" y="-27" width="42" height="52" rx="5" fill="#D9A66B" />
                    <rect x="-12" y="-10" width="24" height="19" rx="4" fill="var(--scene-accent, #FF5B18)" />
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
              <div v-if="delivered" class="rating-row" :style="{ opacity: sceneOpacity }" role="group" aria-label="Rate your Errand Ninja">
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

            <div class="scene-chip" aria-live="polite">
              <span class="scene-chip-text">{{ chipText }}</span>
              <span class="scene-chip-pips" aria-hidden="true">
                <span v-for="step in 4" :key="step" :class="{ done: questStep >= step }"></span>
              </span>
            </div>
            <div v-if="tooltipText" class="scene-tooltip" :class="`tip-${activeTip}`" role="tooltip">{{ tooltipText }}</div>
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
import {
  ArrowRight, Search,
  ShoppingCart, ShoppingBag, Store, Utensils, Soup, Salad, Warehouse,
  Pill, BookOpen, Package, Printer, Shirt, Sandwich, ShoppingBasket,
  Building2, DoorOpen, Drumstick,
  GraduationCap, Briefcase, Users, FlaskConical, Laptop, Dumbbell,
  HeartPulse, Church, MoonStar, Ticket, Clapperboard, Car, Sprout, Home,
} from 'lucide-vue-next'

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
}>()

type Stage = 'idle' | 'pickup' | 'running' | 'handover' | 'delivered'
type Tip = 'vendor' | 'customer' | 'ninja-wallet' | 'vendor-wallet'

/** All placeholder money in one place. */
const pricing: Record<OrderType, {
  label: string
  noun: string
  vendorAmount: number
  ninjaAmount: number
}> = {
  food: { label: 'Food', noun: 'order', vendorAmount: 3500, ninjaAmount: 800 },
  parcel: { label: 'Parcel', noun: 'parcel', vendorAmount: 2200, ninjaAmount: 600 },
  groceries: { label: 'Groceries', noun: 'groceries', vendorAmount: 4200, ninjaAmount: 700 },
  print: { label: 'Print', noun: 'print job', vendorAmount: 1200, ninjaAmount: 400 },
}


/**
 * Campus destinations. The delivery loop rotates through these so the story never
 * implies Erranders only delivers to hostels.
 */
const campusDestinations = [
  { name: 'the Lecture Hall', sign: 'LECTURE HALL' },
  { name: 'the Library', sign: 'LIBRARY' },
  { name: 'the Department Office', sign: 'DEPT. OFFICE' },
  { name: 'the Student Union Building', sign: 'STUDENT UNION' },
  { name: 'the Laboratory', sign: 'LABORATORY' },
  { name: 'the ICT Centre', sign: 'ICT CENTRE' },
  { name: 'the Admin Block', sign: 'ADMIN BLOCK' },
  { name: 'the Sports Complex', sign: 'SPORTS' },
  { name: 'the Health Centre', sign: 'HEALTH CENTRE' },
  { name: 'the Chapel', sign: 'CHAPEL' },
  { name: 'the Mosque', sign: 'MOSQUE' },
  { name: 'the Cafeteria', sign: 'CAFETERIA' },
  { name: 'the Faculty Office', sign: 'FACULTY OFFICE' },
  { name: 'the Auditorium', sign: 'AUDITORIUM' },
  { name: 'the Bookshop', sign: 'BOOKSHOP' },
  { name: 'the Studio', sign: 'STUDIO' },
  { name: 'the Car Park', sign: 'CAR PARK' },
  { name: 'the Campus Farm', sign: 'CAMPUS FARM' },
  { name: 'the Main Gate', sign: 'MAIN GATE' },
  { name: 'the Hall of Residence', sign: 'HOSTEL' },
]
const destinationIndex = ref(0)
const destination = computed(() => campusDestinations[destinationIndex.value % campusDestinations.length])

/**
 * Pickup points. These can be shops, stalls, malls, markets or really any sender.
 * The order type follows the pickup point so the bag icon and pricing make sense.
 */
const pickupPoints: Array<{ name: string; sign: string; orderType: OrderType }> = [
  { name: 'the Supermarket', sign: 'SUPERMARKET', orderType: 'groceries' },
  { name: 'the Shopping Mall', sign: 'MALL', orderType: 'groceries' },
  { name: 'the Campus Kiosk', sign: 'CAMPUS KIOSK', orderType: 'food' },
  { name: 'the Canteen', sign: 'CANTEEN', orderType: 'food' },
  { name: 'the Restaurant', sign: 'RESTAURANT', orderType: 'food' },
  { name: 'the Grocery Store', sign: 'GROCERY STORE', orderType: 'groceries' },
  { name: 'the Mini-Mart', sign: 'MINI-MART', orderType: 'groceries' },
  { name: 'the Pharmacy', sign: 'PHARMACY', orderType: 'parcel' },
  { name: 'the Bookshop', sign: 'BOOKSHOP', orderType: 'parcel' },
  { name: 'the Parcel Hub', sign: 'PARCEL HUB', orderType: 'parcel' },
  { name: 'the Print Shop', sign: 'PRINT SHOP', orderType: 'print' },
  { name: 'the Boutique', sign: 'BOUTIQUE', orderType: 'parcel' },
  { name: 'the Food Court', sign: 'FOOD COURT', orderType: 'food' },
  { name: 'the Market', sign: 'MARKET', orderType: 'groceries' },
  { name: 'the Plaza', sign: 'PLAZA', orderType: 'groceries' },
  { name: 'the Departmental Store', sign: 'DEPT. STORE', orderType: 'groceries' },
  { name: 'the Campus Gate', sign: 'CAMPUS GATE', orderType: 'parcel' },
  { name: 'the Street Vendor', sign: 'STREET VENDOR', orderType: 'food' },
]
const pickupIndex = ref(0)
const pickupPoint = computed(() => pickupPoints[pickupIndex.value % pickupPoints.length])

/** The environment look for pickup and destination edge cases. */
const pickupLooks: Record<string, { icon: any; accent: string }> = {
  SUPERMARKET: { icon: ShoppingCart, accent: '#2F9E6A' },
  MALL: { icon: ShoppingBag, accent: '#0891B2' },
  'CAMPUS KIOSK': { icon: Store, accent: '#F97316' },
  CANTEEN: { icon: Utensils, accent: '#E08A12' },
  RESTAURANT: { icon: Soup, accent: '#E4572E' },
  'GROCERY STORE': { icon: Salad, accent: '#4D9A3A' },
  'MINI-MART': { icon: Warehouse, accent: '#8B5CF6' },
  PHARMACY: { icon: Pill, accent: '#E11D48' },
  BOOKSHOP: { icon: BookOpen, accent: '#C18416' },
  'PARCEL HUB': { icon: Package, accent: '#3B6CE0' },
  'PRINT SHOP': { icon: Printer, accent: '#7C4DDB' },
  BOUTIQUE: { icon: Shirt, accent: '#DB2777' },
  'FOOD COURT': { icon: Sandwich, accent: '#EA7C1F' },
  MARKET: { icon: ShoppingBasket, accent: '#25A244' },
  PLAZA: { icon: Building2, accent: '#0E7490' },
  'DEPT. STORE': { icon: Store, accent: '#4F46E5' },
  'CAMPUS GATE': { icon: DoorOpen, accent: '#64748B' },
  'STREET VENDOR': { icon: Drumstick, accent: '#D97706' },
}

const destinationLooks: Record<string, { icon: any; accent: string }> = {
  'LECTURE HALL': { icon: GraduationCap, accent: '#4F46E5' },
  LIBRARY: { icon: BookOpen, accent: '#C18416' },
  'DEPT. OFFICE': { icon: Briefcase, accent: '#0F766E' },
  'STUDENT UNION': { icon: Users, accent: '#DB2777' },
  LABORATORY: { icon: FlaskConical, accent: '#0891B2' },
  'ICT CENTRE': { icon: Laptop, accent: '#2563EB' },
  'ADMIN BLOCK': { icon: Building2, accent: '#475569' },
  SPORTS: { icon: Dumbbell, accent: '#059669' },
  'HEALTH CENTRE': { icon: HeartPulse, accent: '#E11D48' },
  CHAPEL: { icon: Church, accent: '#B45309' },
  MOSQUE: { icon: MoonStar, accent: '#15803D' },
  CAFETERIA: { icon: Utensils, accent: '#F97316' },
  'FACULTY OFFICE': { icon: Briefcase, accent: '#1D4ED8' },
  AUDITORIUM: { icon: Ticket, accent: '#8B5CF6' },
  BOOKSHOP: { icon: BookOpen, accent: '#C18416' },
  STUDIO: { icon: Clapperboard, accent: '#C026D3' },
  'CAR PARK': { icon: Car, accent: '#64748B' },
  'CAMPUS FARM': { icon: Sprout, accent: '#65A30D' },
  'MAIN GATE': { icon: DoorOpen, accent: '#64748B' },
  HOSTEL: { icon: Home, accent: '#A16207' },
}

const pickupLook = computed(() => pickupLooks[pickupPoint.value.sign] || { icon: Store, accent: '#F97316' })
const destinationLook = computed(() => destinationLooks[destination.value.sign] || { icon: GraduationCap, accent: '#4F46E5' })

/** The backdrop palette changes with the errand kind. */
const sceneOrderThemes: Record<OrderType, {
  sky: string; ground: string; groundEdge: string; line: string;
  far: string; roof: string; window: string; leaf: string; leafDark: string; cloud: string;
}> = {
  food: {
    sky: '#FFF3E6', ground: '#F6E2C8', groundEdge: '#E9C9A6', line: '#DFB78B',
    far: '#F4DFC9', roof: '#EED1B2', window: '#E7C6A7', leaf: '#8FAF7A', leafDark: '#7EA66B', cloud: '#FFF8F1',
  },
  groceries: {
    sky: '#F0F8EE', ground: '#DDEBD9', groundEdge: '#CDE2C9', line: '#AFC9A9',
    far: '#DDEDD8', roof: '#C9E2C4', window: '#B9D7B3', leaf: '#6FA85F', leafDark: '#5E9652', cloud: '#FBFEF7',
  },
  parcel: {
    sky: '#EEF4FF', ground: '#DCE5F8', groundEdge: '#C9D6F0', line: '#A9BCE3',
    far: '#DDE5F6', roof: '#C9D5F0', window: '#B7C7E9', leaf: '#7895C8', leafDark: '#6684B9', cloud: '#FBFCFF',
  },
  print: {
    sky: '#F6F1FF', ground: '#E8E0F8', groundEdge: '#D7CCF0', line: '#B9A9E3',
    far: '#E5DCF6', roof: '#D4C6EF', window: '#C3B2E7', leaf: '#9D8BC9', leafDark: '#8875B8', cloud: '#FEFBFF',
  },
}

const sceneOrder = computed(() => sceneOrderThemes[pickupPoint.value.orderType] || sceneOrderThemes.food)
const sceneThemeStyle = computed<Record<string, string>>(() => ({
  '--scene-sky': sceneOrder.value.sky,
  '--scene-ground': sceneOrder.value.ground,
  '--scene-ground-edge': sceneOrder.value.groundEdge,
  '--scene-ground-line': sceneOrder.value.line,
  '--scene-far': sceneOrder.value.far,
  '--scene-roof': sceneOrder.value.roof,
  '--scene-window': sceneOrder.value.window,
  '--scene-leaf': sceneOrder.value.leaf,
  '--scene-leaf-dark': sceneOrder.value.leafDark,
  '--scene-cloud': sceneOrder.value.cloud,
  '--scene-accent': pickupLook.value.accent,
  '--scene-destination-accent': destinationLook.value.accent,
}))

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
  customer: 'Your bag is handed over at the campus drop-off.',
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

const t = ref(0)
const playing = ref(false)
const sceneCardEl = ref<HTMLElement | null>(null)
const inView = ref(true)
const pageVisible = ref(true)
const orderType = ref<OrderType>(pickupPoints[0].orderType)
const reducedMotion = ref(false)
const deliveries = ref(0)
const xpPoints = ref(34)
const runCounted = ref(false)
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

const questStep = computed(() => ({ idle: 0, pickup: 1, running: 2, handover: 3, delivered: 4 }[stage.value] || 0))

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3)

const level = computed(() => 7 + Math.floor(deliveries.value / 3))

const delivered = computed(() => t.value >= HANDOVER_END)
const runRaw = computed(() => clamp01((t.value - PICKUP_END) / (RUN_END - PICKUP_END)))
const runEase = computed(() => easeInOutCubic(runRaw.value))
const farShift = computed(() => -220 * runEase.value)
const midShift = computed(() => -360 * runEase.value)
const groundShift = computed(() => -600 * runEase.value)
const pickupX = computed(() => 20 - 560 * runEase.value)
const dropoffX = computed(() => 980 - 650 * runEase.value)
const customerBob = computed(() => Math.sin((t.value * (DURATION_MS / 1000)) / 1.8 * Math.PI * 2) * 1.7)

const running = computed(() => t.value >= PICKUP_END && t.value < RUN_END)
const runPhase = computed(() => ((t.value * (DURATION_MS / 1000)) / 0.7) * Math.PI * 2)
const bobPhase = computed(() => ((t.value * (DURATION_MS / 1000)) / 0.35) * Math.PI * 2)
const runSwing = computed(() => Math.sin(runPhase.value))
const ninjaImageHref = computed(() => {
  if (!running.value) return '/humaaans/ninja-stand.svg'
  return runSwing.value >= 0 ? '/humaaans/ninja-run-a.svg' : '/humaaans/ninja-run-b.svg'
})
const ninjaFlip = computed(() => (t.value < PICKUP_END ? -1 : 1))
const ninjaBob = computed(() => (running.value ? -2.2 * Math.sin(bobPhase.value) : 0))

const bag = computed(() => {
  const onBackX = NINJA_X + ninjaFlip.value * -34
  const onBackY = GROUND_Y + ninjaBob.value - 110
  const vendorHand = { x: 172, y: 316 }
  const ninjaHand = { x: 236, y: 321 }
  const ninjaHandover = { x: 300, y: GROUND_Y - 108 }
  // The bag is tilted 8° at hand-off; aim its handle top at the customer's hand.
  const customerHand = { x: 405, y: GROUND_Y - 90.4 + customerBob.value }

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
  // Keep the first render visible while the observer decides whether to play.
  if (!playing.value && t.value === 0) return 1
  if (t.value > FADE_START) {
    return 1 - easeInOutCubic(clamp01((t.value - FADE_START) / (1 - FADE_START)))
  }
  // Fade back in after each loop reset instead of snapping to the new pickup.
  return easeOutCubic(clamp01(t.value / 0.025))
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
  opacity: bannerEase.value * sceneOpacity.value,
  transform: `translate(-50%, ${(1 - bannerEase.value) * -18}px)`,
}))
const walletEase = computed(() => easeOutCubic(clamp01((t.value - (HANDOVER_END + 0.02)) / 0.08)))
const walletStyle = computed(() => ({
  opacity: walletEase.value * sceneOpacity.value,
  transform: `translate(-50%, ${(1 - walletEase.value) * 14}px)`,
}))
const walletCountProgress = computed(() => clamp01((t.value - (HANDOVER_END + 0.03)) / (FADE_START - (HANDOVER_END + 0.03))))
const ninjaWalletAmount = computed(() => Math.round(current.value.ninjaAmount * walletCountProgress.value))
const vendorWalletAmount = computed(() => Math.round(current.value.vendorAmount * walletCountProgress.value))

const chipText = computed(() => {
  if (t.value < PICKUP_END) return `Picking up from ${pickupPoint.value.name}`
  if (t.value < RUN_END) return `On the way to ${destination.value.name}`
  if (t.value < HANDOVER_END) return `Handing over your ${current.value.noun}`
  return 'Your order has arrived'
})

const sceneAriaLabel = computed(() =>
  `Illustrated errand story for ${current.value.label.toLowerCase()}: ${chipText.value}.`
)

const tooltipText = computed(() => {
  if (!activeTip.value) return ''
  if (activeTip.value === 'customer') return `Your bag is handed over at ${destination.value.name}.`
  return tooltips[activeTip.value]
})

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


let rafId = 0
let lastFrame = 0
let loopRunning = false
let sceneObserver: IntersectionObserver | null = null

function tick(now: number) {
  if (!loopRunning) return
  if (!lastFrame) lastFrame = now
  const delta = Math.min(100, now - lastFrame)
  lastFrame = now
  if (playing.value) {
    const next = t.value + delta / DURATION_MS
    if (next >= 1) {
      if (t.value < HANDOVER_END) completeDelivery()
      destinationIndex.value = (destinationIndex.value + 1) % campusDestinations.length
      pickupIndex.value = (pickupIndex.value + 1) % pickupPoints.length
      orderType.value = pickupPoints[pickupIndex.value].orderType
      t.value = 0
      runCounted.value = false
      rating.value = 0
      ratedThisRun.value = false
    } else {
      t.value = next
      if (t.value >= HANDOVER_END && !runCounted.value) completeDelivery()
    }
  }
  rafId = window.requestAnimationFrame(tick)
}

function startLoop() {
  if (loopRunning) return
  loopRunning = true
  lastFrame = 0
  rafId = window.requestAnimationFrame(tick)
}

function stopLoop() {
  loopRunning = false
  if (rafId) {
    window.cancelAnimationFrame(rafId)
    rafId = 0
  }
  lastFrame = 0
}

/** Only advance the story while it is both on screen and the tab is visible. */
function syncLoop() {
  if (playing.value && inView.value && pageVisible.value) startLoop()
  else stopLoop()
}

function handleVisibilityChange() {
  pageVisible.value = document.visibilityState !== 'hidden'
  syncLoop()
}

onMounted(() => {
  // Preload the character frames so the run-cycle swap does not flicker.
  for (const name of ['vendor', 'customer', 'ninja-stand', 'ninja-run-a', 'ninja-run-b']) {
    const img = new Image()
    img.src = `/humaaans/${name}.svg`
  }
  reducedMotion.value = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
  pageVisible.value = document.visibilityState !== 'hidden'
  if (reducedMotion.value) {
    t.value = FADE_START
    playing.value = false
  } else {
    // Start just inside the fade so the first visible frame is never blank.
    if (t.value === 0) t.value = 0.02
    playing.value = true
  }

  document.addEventListener('visibilitychange', handleVisibilityChange)
  if ('IntersectionObserver' in window && sceneCardEl.value) {
    sceneObserver = new IntersectionObserver((entries) => {
      inView.value = entries[0]?.isIntersecting ?? true
      syncLoop()
    }, { threshold: 0.08 })
    sceneObserver.observe(sceneCardEl.value)
  }
  syncLoop()
})

onBeforeUnmount(() => {
  stopLoop()
  sceneObserver?.disconnect()
  sceneObserver = null
  document.removeEventListener('visibilitychange', handleVisibilityChange)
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

/* Keep the search input clean when focused; the light search-form border is enough. */
.errandr-hero .search-input:focus,
.errandr-hero .search-input:focus-visible {
  outline: none;
  box-shadow: none;
  border-radius: 0;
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
  display: inline-flex;
  align-items: center;
  gap: 8px;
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

.scene-chip-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scene-chip-pips {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex: none;
}

.scene-chip-pips > span {
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: rgba(28, 21, 17, 0.16);
  transition: background 0.25s ease, transform 0.25s ease;
}

.scene-chip-pips > span.done {
  background: var(--scene-accent, #FF5B18);
  transform: scale(1.1);
}

/* Environment emblems give each pickup/destination edge case its own identity. */
.scene-emblem-bob {
  transform-box: fill-box;
  transform-origin: center;
  animation: emblem-bob 2.8s ease-in-out infinite;
}

.destination-emblem .scene-emblem-bob {
  animation-delay: -1.1s;
}

.pickup-emblem .scene-emblem-ring {
  stroke: var(--scene-accent, #FF5B18);
}

.destination-emblem .scene-emblem-ring {
  stroke: var(--scene-destination-accent, #3B6CE0);
}

.pickup-emblem .scene-emblem-icon {
  color: var(--scene-accent, #FF5B18);
}

.destination-emblem .scene-emblem-icon {
  color: var(--scene-destination-accent, #3B6CE0);
}

@keyframes emblem-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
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
  .scene-emblem-bob,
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
  background: var(--scene-sky, #FFF1E2);
  transition: background-color 0.4s ease;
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
  .errandr-hero {
    min-height: 0;
    height: auto;
    padding: 16px 16px 22px;
  }

  /* The Christmas shell removes the nav offset, so its hero clears the nav itself. */
  :global(.landing.is-christmas .errandr-hero) {
    min-height: 0;
    height: auto;
    padding-top: 88px;
    padding-bottom: 22px;
  }

  .hero-main {
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    gap: 18px;
    margin-top: 16px;
    padding-top: 0;
  }

  .copy-col {
    width: 100%;
  }

  .carousel-eyebrow {
    margin-bottom: 10px;
    font-size: 11px;
    line-height: 1.35;
  }

  .carousel-headline {
    margin-bottom: 14px;
    font-size: clamp(30px, 8.4vw, 36px);
    line-height: 1.06;
  }

  .carousel-lede {
    margin-bottom: 14px;
    font-size: 14px;
    line-height: 1.48;
  }

  .search-wrap {
    max-width: 100%;
    margin-bottom: 0;
  }

  .search-form {
    height: 46px;
  }

  .search-input {
    font-size: 12px;
  }

  .search-submit {
    height: 36px;
    padding: 0 12px;
    font-size: 11px;
  }

  .scene-col {
    position: relative;
    inset: auto;
    z-index: 2;
    width: calc(100% + 32px);
    height: auto;
    margin-left: -16px;
    margin-right: -16px;
  }

  .scene-card {
    position: relative;
    inset: auto;
    width: 100%;
    height: auto;
    aspect-ratio: 4 / 3;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }

  .scene-svg {
    width: 100%;
    height: 100%;
  }

  /* Fade only the artwork into the page; the stage chip and result cards stay crisp. */
  .scene-visual {
    -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 12%, #000 88%, transparent 100%);
    mask-image: linear-gradient(to bottom, transparent 0%, #000 12%, #000 88%, transparent 100%);
  }

  .scene-chip {
    display: block;
    left: 12px;
    top: 12px;
    bottom: auto;
    max-width: calc(100% - 32px);
    padding: 5px 10px;
    font-size: 10px;
  }

  /* The delivered banner occupies the top-centre slot at the end of the story. */
  .scene-card[data-stage="delivered"] .scene-chip {
    opacity: 0;
    visibility: hidden;
  }

  .delivery-banner {
    top: 10px;
    bottom: auto;
    padding: 6px 12px;
    font-size: 10px;
  }

  .wallet-row {
    bottom: 44px;
    gap: 6px;
  }

  .wallet-card {
    min-width: 0;
    padding: 6px 8px;
    border-radius: 10px;
    gap: 2px;
  }

  .wallet-title {
    font-size: 9px;
  }

  .wallet-amount {
    font-size: 12px;
  }

  .rating-row {
    bottom: 8px;
    gap: 4px;
    padding: 4px 8px;
  }

  .rating-caption {
    font-size: 10px;
  }

  .star-btn {
    width: 18px;
    height: 18px;
  }

  .star-btn svg {
    width: 14px;
    height: 14px;
  }

  .rating-thanks {
    font-size: 9px;
  }

  .scene-tooltip,
  .hotspot {
    display: none;
  }
}
</style>
