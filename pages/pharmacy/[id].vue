<template>
  <div class="min-h-screen bg-[#FBFDF9] pb-24">
    <!-- Hero -->
    <div class="relative overflow-hidden rounded-b-[2rem] bg-gradient-to-br from-[#FFF7F2] via-[#FFEEE3] to-[#FFE1D1] px-4 pb-7 pt-6">
      <div class="mx-auto max-w-6xl">
        <div class="mb-4 flex items-center justify-between">
          <button class="flex h-9 w-9 items-center justify-center rounded-full bg-white/70 backdrop-blur" @click="router.back()">
            <ArrowLeft class="h-4 w-4 text-[#14110D]" />
          </button>
          <span class="rounded-full bg-white/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8A3B12]">
            Pharmacy
          </span>
        </div>

        <div class="mt-1 flex items-center gap-3">
          <!-- The shop's own mark. A pharmacy without an uploaded logo gets its initials, not an empty square. -->
          <div class="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/60 bg-white shadow-sm">
            <img v-if="vendor?.logo" :src="vendor.logo" :alt="vendor.storeName" class="h-full w-full object-contain p-1" />
            <span v-else class="text-lg font-black text-[#14110D]">{{ pharmacyInitials }}</span>
          </div>

          <div class="min-w-0">
            <h1 class="truncate text-2xl font-black leading-tight tracking-tight text-[#14110D] sm:text-4xl">
              {{ vendor?.storeName || 'Pharmacy' }}
            </h1>
            <p class="mt-0.5 line-clamp-1 text-[11px] font-semibold text-[#8A5B3E] sm:text-xs">
              Licensed pharmacy · medicines delivered to your door
            </p>
          </div>
        </div>

        <div class="mt-3 flex flex-wrap gap-1.5 text-[10px] font-bold">
          <span v-if="vendor?.pharmacyLicence?.pcnPremisesLicence" class="rounded-full bg-white/80 px-2.5 py-1 text-[#14110D]">
            PCN {{ vendor.pharmacyLicence.pcnPremisesLicence }}
          </span>
          <span v-if="vendor?.pharmacyLicence?.superintendentPharmacist" class="rounded-full bg-white/80 px-2.5 py-1 text-[#14110D]">
            Supt. {{ vendor.pharmacyLicence.superintendentPharmacist }}
          </span>
          <span class="rounded-full bg-[#FF5C1A] px-2.5 py-1 text-white">Delivery from ₦{{ (vendor?.deliveryFee || 0).toLocaleString() }}</span>
        </div>

        <!-- One action in the hero: talk to a person. Prescriptions are handled at checkout, where the medicine is. -->
        <div class="mt-4 rounded-2xl border border-[#FFD9C2] bg-white p-3.5">
          <div class="min-w-0">
            <p class="text-[12.5px] font-bold text-[#14110D]">Not sure it is safe for you?</p>
            <p class="mt-0.5 text-[11px] leading-snug text-[#7A5A47]">
              Ask free, or book a pharmacist's time when you need a proper review.
            </p>
          </div>

          <!-- Two rows, one tap each: a list reads faster than two heavy blocks side by side. -->
          <div class="mt-2.5 divide-y divide-[#F1E7DE] rounded-xl border border-[#F1E7DE] bg-white">
            <button
              type="button"
              class="flex w-full items-center gap-2.5 px-3 py-2.5 text-left"
              @click="openChat()"
            >
              <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#FFF3ED] text-[#FF5C1A]">
                <MessageCircle class="h-4 w-4" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block text-[12.5px] font-bold text-[#14110D]">Ask a pharmacist</span>
                <span class="block text-[10.5px] text-[#7A5A47]">Free · usually replies in minutes</span>
              </span>
              <span v-if="unreadTotal > 0" class="grid h-4 min-w-4 place-items-center rounded-full bg-[#FF5C1A] px-1 text-[9px] font-black text-white">{{ unreadTotal }}</span>
              <ChevronRight class="h-4 w-4 shrink-0 text-[#C0A392]" />
            </button>

            <button
              v-if="offerings.length"
              type="button"
              class="flex w-full items-center gap-2.5 px-3 py-2.5 text-left"
              @click="allConsultsOpen = true"
            >
              <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#EAF6E2] text-[#2C6B1F]">
                <CalendarDays class="h-4 w-4" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block text-[12.5px] font-bold text-[#14110D]">Book a consultation</span>
                <span class="block text-[10.5px] text-[#6E8A66]">
                  {{ offerings.length }} option{{ offerings.length === 1 ? '' : 's' }}<template v-if="cheapestConsultPrice !== null"> · from ₦{{ cheapestConsultPrice.toLocaleString() }}</template>
                </span>
              </span>
              <ChevronRight class="h-4 w-4 shrink-0 text-[#C0A392]" />
            </button>
          </div>
        </div>


      </div>
    </div>

    <!-- Categories and search -->
    <div class="mx-auto max-w-6xl px-3.5">
      <div class="relative mt-5">
        <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9E82]" />
        <input
          v-model="medSearch"
          type="search"
          placeholder="Search medicines, strengths or what they treat"
          class="w-full rounded-xl border border-[#DDEBD4] bg-white py-2.5 pl-10 pr-9 text-[13px] font-medium text-[#12300F] outline-none focus:border-[#7FBF62]"
        />
        <button
          v-if="medSearch"
          type="button"
          class="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-[#F0F6EC] text-[#5C7A52]"
          aria-label="Clear search"
          @click="medSearch = ''"
        >×</button>
      </div>

      <p v-if="medSearch.trim()" class="mt-1.5 text-[10.5px] font-semibold text-[#7C9075]">
        {{ filtered.length }} {{ filtered.length === 1 ? 'medicine' : 'medicines' }} for "{{ medSearch.trim() }}"
      </p>

      <div class="mt-3 flex gap-2 overflow-x-auto pb-2">
        <button
          v-for="c in categories" :key="c"
          class="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition"
          :class="activeCategory === c ? 'bg-[#12300F] text-white' : 'bg-white text-[#3A5233] border border-[#DDEBD4]'"
          @click="activeCategory = c"
        >{{ c }}</button>
      </div>

      <!-- Time-critical lanes: the window in which this app beats a chemist and a hospital queue. -->
      <div class="mt-3 flex gap-2 overflow-x-auto pb-1">
        <button
          v-for="lane in fastLanes"
          :key="lane.id"
          type="button"
          class="shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition"
          :class="quickLane === lane.id ? 'border-[#12300F] bg-[#12300F] text-white' : 'border-[#DDEBD4] bg-white text-[#3A5233]'"
          @click="applyLane(lane)"
        >
          {{ lane.label }}
        </button>
        <button
          type="button"
          class="shrink-0 rounded-full border border-[#FF5C1A] bg-[#FF5C1A]/10 px-3 py-1.5 text-[11px] font-bold text-[#C2410C]"
          @click="triageOpen = true"
        >
          What's wrong?
        </button>
      </div>

      <p v-if="laneNotice" class="mt-2 rounded-xl bg-[#F6FAF3] px-3 py-2 text-[11px] leading-snug text-[#3A5233]">
        {{ laneNotice }}
      </p>

      <!-- Red flags: stop shopping. This is the escalation the app owes someone who is actually unwell. -->
      <div v-if="triageEntry?.redFlags?.length" class="mt-2 rounded-xl border border-rose-200 bg-rose-50 p-3">
        <p class="text-[11.5px] font-black text-rose-900">Go to a hospital now if any of these apply</p>
        <ul class="mt-1 space-y-0.5">
          <li v-for="flag in triageEntry.redFlags" :key="flag" class="text-[11px] leading-snug text-rose-800">• {{ flag }}</li>
        </ul>
        <div class="mt-2 flex gap-2">
          <a
            :href="hospitalDirections"
            target="_blank"
            rel="noopener"
            class="rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-bold text-white"
          >Directions to LUTH</a>
          <button type="button" class="rounded-lg border border-rose-300 px-2.5 py-1.5 text-[11px] font-bold text-rose-800" @click="openChat()">
            Ask a pharmacist
          </button>
        </div>
        <p class="mt-1.5 text-[10px] leading-snug text-rose-700">
          This screen is a shop, not a clinic. Nothing here is a diagnosis.
        </p>
      </div>

      <!-- Products -->
      <div v-if="loading" class="py-16 text-center text-sm text-gray-400">Loading medicines…</div>

      <div v-else class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <div
          v-for="p in filtered"
          :key="p._id"
          class="flex flex-col overflow-hidden rounded-2xl border border-[#E7F1E0] bg-white transition-shadow hover:shadow-[0_10px_24px_-16px_rgba(18,48,15,0.5)]"
        >
          <button type="button" class="relative flex h-32 w-full items-center justify-center bg-[#F6FAF3]" @click="openDetails(p)">
            <img v-if="p.image" :src="p.image" class="h-full w-full object-cover" :alt="p.name" />
            <Package v-else class="h-8 w-8 text-[#C9DCC0]" />
            <span v-if="needsRx(p)" class="absolute left-2 top-2 rounded bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">Rx</span>
            <span v-if="p.minimumAge" class="absolute left-2 top-7 rounded bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">{{ p.minimumAge }}+</span>
            <span v-if="p.isColdChain" class="absolute right-2 top-2 rounded bg-blue-600 px-1.5 py-0.5 text-[9px] font-bold text-white">Cold</span>
          </button>

          <div class="flex flex-1 flex-col justify-between p-3">
            <button type="button" class="text-left" @click="openDetails(p)">
              <p class="line-clamp-2 text-xs font-bold leading-tight text-[#12300F]">{{ p.name }}</p>
              <p v-if="p.description" class="mt-1 line-clamp-2 text-[10.5px] leading-snug text-[#6E8A66]">{{ p.description }}</p>
              <p v-if="p.nafdacNumber" class="mt-0.5 text-[10px] text-[#7C9075]">NAFDAC {{ p.nafdacNumber }}</p>
              <p class="mt-1 text-[10px] font-semibold" :class="inStock(p) ? 'text-emerald-700' : 'text-rose-600'">
                {{ inStock(p) ? 'In stock' : 'Out of stock' }}
              </p>
            </button>

            <div class="mt-2 flex items-center justify-between gap-1.5">
              <span class="text-sm font-black text-[#12300F]">
                <span v-if="hasVariants(p)" class="text-[10px] font-semibold text-[#6E8A66]">from </span>₦{{ (hasVariants(p) ? lowestVariantPrice(p) : (p.price || 0)).toLocaleString() }}
                <span v-if="supportsLoose(p)" class="block text-[9.5px] font-semibold text-[#6E8A66]">
                  or ₦{{ loosePrice(p).toLocaleString() }}/{{ looseUnitLabel(p) }} · min {{ minLoose(p) }}
                </span>
              </span>
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  class="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DDEBD4] text-[#3A5233]"
                  title="Ask the pharmacist about this medicine"
                  @click="openChat(p)"
                >
                  <MessageCircle class="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  class="flex h-7 items-center gap-1 rounded-lg bg-[#12300F] px-2.5 text-[11px] font-bold text-white disabled:opacity-40"
                  :disabled="!inStock(p)"
                  @click="add(p, 1, 'pack', hasVariants(p) ? (p.variants.find((v: any) => variantStock(p, v)) || null) : null)"
                >
                  <Plus class="h-3 w-3" /> Add
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!loading && !filtered.length" class="py-14 text-center">
        <p class="text-sm font-bold text-[#12300F]">
          {{ medSearch.trim() ? 'No medicine matches that search' : 'Nothing in this category yet' }}
        </p>
        <p class="mx-auto mt-1 max-w-[260px] text-[11.5px] leading-snug text-[#6E8A66]">
          {{ medSearch.trim()
            ? 'Try the generic name, the strength, or what it treats — or ask the pharmacist, they may have it behind the counter.'
            : 'The pharmacy has not listed anything here yet.' }}
        </p>
        <button
          v-if="medSearch.trim()"
          type="button"
          class="mt-3 rounded-lg bg-[#12300F] px-3 py-2 text-[11px] font-bold text-white"
          @click="openChat()"
        >Ask the pharmacist</button>
      </div>
    </div>

    <!-- Uploaded prescription, full size -->
    <Teleport to="body">
      <div v-if="rxPreviewOpen" class="fixed inset-0 z-[220] flex items-center justify-center bg-gray-900/80 p-4" @click="rxPreviewOpen = false">
        <img :src="prescriptionImage" alt="Prescription" class="max-h-[88vh] max-w-full rounded-xl object-contain" />
      </div>
    </Teleport>

    <!-- Medicine details: what it is, whether it is safe for you, and the two things you can do -->
    <Teleport to="body">
      <div v-if="selected" class="fixed inset-0 z-[210] flex items-stretch justify-center sm:items-center">
        <div class="absolute inset-0 bg-gray-900/50" @click="selected = null" />
        <div class="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-white sm:h-[92vh] sm:max-w-lg sm:rounded-3xl">
          <!--
            The close button used to sit inside the scrolling content, so the first swipe on a phone carried it off the top of
            the sheet and the only way out was the backdrop. It is in a bar that does not scroll now, with the safe-area inset
            so it clears a notch.
          -->
          <div
            class="flex shrink-0 items-center justify-between border-b border-gray-100 bg-white px-4 py-3"
            style="padding-top: calc(0.75rem + env(safe-area-inset-top, 0px))"
          >
            <div class="min-w-0">
              <p class="text-[10px] font-bold uppercase tracking-wider text-[#FF5C1A]">Medicine</p>
              <p class="truncate text-[13px] font-bold text-gray-900">{{ selected.name }}</p>
            </div>
            <button
              type="button"
              class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gray-50 text-gray-500 transition hover:bg-gray-100"
              aria-label="Close"
              @click="selected = null"
            >
              <X class="h-4 w-4" />
            </button>
          </div>

          <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom,0px)]">
          <div class="relative flex h-44 items-center justify-center bg-[#F6FAF3]">
            <img v-if="selected.image" :src="selected.image" class="h-full w-full object-cover" :alt="selected.name" />
            <Package v-else class="h-10 w-10 text-[#C9DCC0]" />
          </div>

          <div class="space-y-4 p-5">
            <div>
              <div class="flex flex-wrap items-center gap-1.5">
                <span v-if="needsRx(selected)" class="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">Prescription only</span>
                <span v-if="selected.minimumAge" class="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700">{{ selected.minimumAge }}+</span>
                <span v-if="selected.isColdChain" class="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase text-blue-700">Cold chain</span>
                <span class="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase" :class="inStock(selected) ? 'text-emerald-700' : 'text-rose-600'">
                  {{ inStock(selected) ? 'In stock' : 'Out of stock' }}
                </span>
              </div>
              <h3 class="mt-2 text-xl font-black leading-tight text-[#12300F]">{{ selected.name }}</h3>
              <p class="mt-1 text-2xl font-black text-[#0F6B3D]">
                ₦{{ (selectedVariant ? Number(selectedVariant.price) : purchaseMode === 'loose' ? loosePrice(selected) : (selected.price || 0)).toLocaleString() }}
                <span v-if="purchaseMode === 'loose'" class="text-[11px] font-bold text-[#6E8A66]">per {{ looseUnitLabel(selected) }}</span>
              </p>
            </div>

            <p v-if="selected.description" class="text-sm leading-relaxed text-[#3A5233]">{{ selected.description }}</p>

            <div class="space-y-2 rounded-xl bg-[#F6FAF3] p-3 text-[11.5px] text-[#3A5233]">
              <p v-if="selected.nafdacNumber"><span class="font-bold">NAFDAC:</span> {{ selected.nafdacNumber }}</p>
              <p v-if="needsRx(selected)"><span class="font-bold">Prescription:</span> a pharmacist checks your prescription before this leaves the store.</p>
              <p v-if="selected.minimumAge"><span class="font-bold">Age:</span> only sold to customers aged {{ selected.minimumAge }} or over.</p>
              <p v-if="selected.isColdChain"><span class="font-bold">Handling:</span> kept cold (2–8°C) and carried by a rider with an insulated bag.</p>
              <p v-if="!needsRx(selected)"><span class="font-bold">No prescription needed.</span> A pharmacist still reviews the order before dispatch.</p>
              <p><span class="font-bold">Delivery:</span> to your hostel door, usually 15–30 minutes after the pharmacy confirms.</p>
            </div>

            <!-- Strengths as one scannable row: label, price, and whether it is available. -->
            <div v-if="hasVariants(selected)">
              <p class="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7C9075]">Strength</p>
              <div class="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                <button
                  v-for="v in selected.variants"
                  :key="v.label"
                  type="button"
                  class="min-w-[84px] shrink-0 rounded-xl border px-3 py-2 text-left transition"
                  :class="[
                    selectedVariant?.label === v.label
                      ? 'border-[#12300F] bg-[#12300F] text-white'
                      : 'border-[#E4EFDC] bg-white text-[#12300F]',
                    !variantStock(selected, v) ? 'opacity-40' : '',
                  ]"
                  :disabled="!variantStock(selected, v)"
                  @click="selectedVariant = v"
                >
                  <span class="block text-[13px] font-black" :class="!variantStock(selected, v) ? 'line-through' : ''">{{ v.label }}</span>
                  <span class="mt-0.5 block text-[11px] font-bold" :class="selectedVariant?.label === v.label ? 'text-white/80' : 'text-[#6E8A66]'">
                    ₦{{ Number(v.price).toLocaleString() }}
                  </span>
                </button>
              </div>
            </div>

            <div v-if="supportsLoose(selected) && !hasVariants(selected)" class="rounded-xl border border-[#DDEBD4] p-1">
              <div class="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  class="rounded-lg px-2 py-2 text-[11.5px] font-bold transition"
                  :class="purchaseMode === 'pack' ? 'bg-[#12300F] text-white' : 'text-[#3A5233]'"
                  @click="purchaseMode = 'pack'; detailsQty = 1"
                >Sealed pack</button>
                <button
                  type="button"
                  class="rounded-lg px-2 py-2 text-[11.5px] font-bold transition"
                  :class="purchaseMode === 'loose' ? 'bg-[#12300F] text-white' : 'text-[#3A5233]'"
                  @click="purchaseMode = 'loose'; detailsQty = minLoose(selected)"
                >Loose · ₦{{ loosePrice(selected).toLocaleString() }}/{{ looseUnitLabel(selected) }}</button>
              </div>
              <p class="px-2 pb-1.5 pt-1 text-[10px] text-[#6E8A66]">
                {{ selected.unitsPerPack }} {{ looseUnitLabel(selected) }} in a pack. Loose sales start at
                {{ minLoose(selected) }} {{ looseUnitLabel(selected) }}.
              </p>
            </div>

            <div v-if="inStock(selected)" class="flex items-center justify-between rounded-xl border border-[#DDEBD4] px-3 py-2">
              <span class="text-xs font-bold text-[#12300F]">
                {{ purchaseMode === 'loose' ? `How many ${looseUnitLabel(selected)}` : 'Quantity' }}
              </span>
              <div class="flex items-center gap-3">
                <button type="button" class="grid h-7 w-7 place-items-center rounded-lg border border-[#DDEBD4]" @click="detailsQty = Math.max(purchaseMode === 'loose' ? minLoose(selected) : 1, detailsQty - 1)">−</button>
                <span class="w-5 text-center text-sm font-black text-[#12300F]">{{ detailsQty }}</span>
                <button type="button" class="grid h-7 w-7 place-items-center rounded-lg border border-[#DDEBD4]" @click="detailsQty = Math.min(maxPerOrder(selected), detailsQty + 1)">+</button>
              </div>
            </div>

            <p class="text-center text-[10px] leading-snug text-gray-400">
              Not for emergencies. If someone is unwell now, go to a hospital.
            </p>
          </div>
          </div>

          <!-- Sticky actions: the price and the button stay visible however far the safety notes are scrolled. -->
          <div class="shrink-0 border-t border-gray-100 bg-white px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
            <div class="flex items-center justify-between gap-3">
              <div class="min-w-0">
                <p class="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total</p>
                <p class="text-lg font-black leading-tight text-[#12300F]">
                  ₦{{ ((selectedVariant ? Number(selectedVariant.price) : purchaseMode === 'loose' ? loosePrice(selected) : (selected.price || 0)) * detailsQty).toLocaleString() }}
                </p>
              </div>
              <button
                type="button"
                class="shrink-0 rounded-xl bg-[#12300F] px-4 py-3 text-sm font-bold text-white disabled:opacity-40"
                :disabled="!inStock(selected)"
                @click="addFromDetails()"
              >
                {{ inStock(selected)
                  ? `Add ${detailsQty}${selectedVariant ? ' × ' + selectedVariant.label : purchaseMode === 'loose' ? ' ' + looseUnitLabel(selected) : ''}`
                  : 'Out of stock' }}
              </button>
            </div>
            <button
              type="button"
              class="mt-2 w-full rounded-xl border border-[#DDEBD4] py-2.5 text-[12px] font-bold text-[#12300F]"
              @click="askAboutSelected"
            >
              Ask the pharmacist about this
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Cart bar: the page had add-to-cart with no route to checkout. -->
    <div v-if="cartCount > 0" class="fixed bottom-4 left-0 right-0 z-[120] px-4">
      <button
        class="mx-auto flex w-full max-w-md items-center justify-between gap-3 rounded-2xl bg-[#12300F] px-4 py-3 text-white shadow-2xl"
        @click="goToCart"
      >
        <span class="flex items-center gap-2 text-xs font-bold">
          <ShoppingCart class="h-4 w-4" />
          {{ cartCount }} item{{ cartCount === 1 ? '' : 's' }} · ₦{{ cartTotal.toLocaleString() }}
        </span>
        <span class="flex items-center gap-1.5 text-sm font-black">
          Checkout <ArrowRight class="h-4 w-4" />
        </span>
      </button>
    </div>

    <!-- Confirming: the tap starts a real request, so say so instead of appearing frozen. -->
    <Teleport to="body">
      <div v-if="confirmingConsult" class="fixed inset-0 z-[280] flex items-center justify-center bg-gray-900/40 px-6">
        <div class="flex w-full max-w-xs flex-col items-center gap-3 rounded-2xl bg-white px-5 py-6 text-center shadow-xl">
          <span class="h-8 w-8 animate-spin rounded-full border-2 border-[#FF5C1A]/25 border-t-[#FF5C1A]" />
          <p class="text-[13px] font-bold text-[#14110D]">Confirming with the pharmacy…</p>
          <p class="text-[11px] leading-snug text-gray-500">
            Checking the price, the slot and your wallet. This takes a moment.
          </p>
        </div>
      </div>
    </Teleport>

    <!-- Wallet short? Pay by card — the money exists, it is just not in the wallet. -->
    <Teleport to="body">
      <div v-if="cardPrompt" class="fixed inset-0 z-[275] flex items-end justify-center sm:items-center">
        <div class="absolute inset-0 bg-gray-900/50" @click="cardPrompt = null" />
        <div class="relative w-full max-w-md rounded-t-3xl bg-white px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] pt-6 sm:rounded-3xl">
          <!-- Icon on top, then the amount: this is a decision about money, not a footnote. -->
          <div class="flex flex-col items-center text-center">
            <span class="grid h-14 w-14 place-items-center rounded-full bg-[#FFF3ED] text-[#FF5C1A]">
              <CreditCard class="h-6 w-6" />
            </span>
            <p class="mt-3 text-[17px] font-black leading-tight text-[#14110D]">Pay ₦{{ (Number(cardPrompt.offering?.price || 0) + serviceFeeFor(cardPrompt.offering?.price)).toLocaleString() }} by card</p>
            <p class="mt-1 text-[11.5px] leading-snug text-gray-500">Your wallet is short — pay for this consultation directly instead.</p>
          </div>

          <div v-if="Number(cardPrompt.offering?.price) > 0" class="mt-4 space-y-1.5 rounded-xl bg-gray-50 px-4 py-3">
            <div class="flex items-center justify-between text-[12.5px]">
              <span class="text-gray-600">Consultation</span>
              <span class="font-bold text-[#14110D]">₦{{ Number(cardPrompt.offering?.price || 0).toLocaleString() }}</span>
            </div>
            <div class="flex items-center justify-between text-[12.5px]">
              <span class="text-gray-600">Service fee</span>
              <span class="font-bold text-[#14110D]">₦{{ serviceFeeFor(cardPrompt.offering?.price).toLocaleString() }}</span>
            </div>
            <div class="flex items-center justify-between border-t border-gray-200 pt-1.5 text-[13px]">
              <span class="font-bold text-gray-800">Total</span>
              <span class="font-black text-[#14110D]">₦{{ (Number(cardPrompt.offering?.price || 0) + serviceFeeFor(cardPrompt.offering?.price)).toLocaleString() }}</span>
            </div>
          </div>

          <p class="mt-3 text-center text-[11px] leading-snug text-gray-500">
            The pharmacy is paid the same either way.
          </p>

          <button
            class="mt-4 w-full rounded-xl bg-[#FF5C1A] py-3.5 text-sm font-bold text-white disabled:opacity-50"
            :disabled="startingCard"
            @click="payByCard"
          >{{ startingCard ? 'Opening Paystack…' : 'Continue to card payment' }}</button>
          <button class="mt-2 w-full py-2.5 text-[11.5px] font-semibold text-gray-400" @click="cardPrompt = null">Not now</button>
        </div>
      </div>
    </Teleport>

    <!-- Sign in before starting something that belongs to a person. -->
    <Teleport to="body">
      <div v-if="authPrompt" class="fixed inset-0 z-[270] flex items-end justify-center sm:items-center">
        <div class="absolute inset-0 bg-gray-900/50" @click="authPrompt = false" />
        <div class="relative w-full max-w-md rounded-t-3xl bg-white p-5 sm:rounded-3xl">
          <div class="flex items-start gap-3">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFF3ED] text-[#FF5C1A]">
              <MessageCircle class="h-5 w-5" />
            </span>
            <div class="min-w-0">
              <p class="text-sm font-black text-[#14110D]">Sign in to {{ pendingAction || 'continue' }}</p>
              <p class="mt-1 text-[11.5px] leading-snug text-[#7A5A47]">
                A pharmacist needs to know who they are advising, and your answers and prescriptions belong to your account. It takes a minute.
              </p>
            </div>
          </div>

          <div class="mt-4 space-y-2">
            <button class="w-full rounded-xl bg-[#FF5C1A] py-3 text-sm font-bold text-white" @click="goToAuth('/auth/login')">
              Sign in
            </button>
            <button class="w-full rounded-xl border border-[#E7D8CE] py-3 text-sm font-bold text-[#14110D]" @click="goToAuth('/auth/register')">
              Create an account
            </button>
            <button class="w-full py-2 text-[11px] font-semibold text-gray-400" @click="authPrompt = false">
              Just browsing for now
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- All consultations: a pharmacy may offer ten, and the hero is not a directory. -->
    <Teleport to="body">
      <div v-if="allConsultsOpen" class="fixed inset-0 z-[250] flex items-end justify-center sm:items-center">
        <div class="absolute inset-0 bg-gray-900/50" @click="allConsultsOpen = false" />
        <div class="relative flex max-h-[85vh] w-full max-w-md flex-col rounded-t-3xl bg-white sm:rounded-3xl">
          <div class="flex items-start justify-between border-b border-gray-100 px-4 py-3">
            <div>
              <p class="text-[10px] font-bold uppercase tracking-wider text-[#FF5C1A]">Pharmacist</p>
              <h3 class="text-sm font-black text-gray-900">All consultations</h3>
            </div>
            <button class="rounded-full bg-gray-50 p-2 text-gray-500" aria-label="Close" @click="allConsultsOpen = false">
              <X class="h-4 w-4" />
            </button>
          </div>

          <div class="min-h-0 flex-1 overflow-y-auto p-3">
            <input
              v-model="consultSearch"
              type="search"
              placeholder="Search consultations"
              class="mb-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-[12.5px] outline-none focus:border-[#FF5C1A] focus:bg-white"
            />
            <button
              v-for="o in filteredOfferings"
              :key="o._id"
              type="button"
              class="mb-1.5 flex w-full items-center justify-between gap-3 rounded-xl border border-gray-100 bg-white px-3 py-2.5 text-left"
              @click="allConsultsOpen = false; bookConsultation(o)"
            >
              <span class="min-w-0">
                <span class="block text-[12.5px] font-bold text-[#14110D]">{{ o.title }}</span>
                <span class="block text-[10.5px] text-gray-500">{{ o.durationMinutes }} min · {{ o.mode === 'in_person' ? 'in person' : o.mode }}</span>
                <span v-if="Number(o.price) > 0" class="mt-0.5 block text-[10px] text-gray-400">
                  ₦{{ Number(o.price).toLocaleString() }} + ₦{{ serviceFeeFor(o.price).toLocaleString() }} fee
                </span>
              </span>
              <span class="shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-bold"
                :class="Number(o.price) > 0 ? 'bg-[#FF5C1A] text-white' : 'bg-emerald-50 text-emerald-700'">
                {{ Number(o.price) > 0 ? '₦' + (Number(o.price) + serviceFeeFor(o.price)).toLocaleString() : 'Free' }}
              </span>
            </button>
            <p v-if="!filteredOfferings.length" class="py-6 text-center text-[11.5px] text-gray-500">
              Nothing matches that search.
            </p>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Scheduling a call or a visit. A chat starts now; these happen at a time. -->
    <Teleport to="body">
      <div v-if="scheduling" class="fixed inset-0 z-[235] flex items-end justify-center sm:items-center">
        <div class="absolute inset-0 bg-gray-900/50" @click="scheduling = null" />
        <div class="relative w-full max-w-md rounded-t-3xl bg-white p-4 sm:rounded-3xl">
          <div class="mb-3 flex items-start justify-between">
            <div>
              <p class="text-[10px] font-bold uppercase tracking-wider text-[#FF5C1A]">
                {{ scheduling.mode === 'call' ? 'Phone consultation' : scheduling.mode === 'video' ? 'Video consultation' : 'In-person visit' }}
              </p>
              <h3 class="text-sm font-black text-gray-900">{{ scheduling.title }}</h3>
              <p class="mt-0.5 text-[11px] text-gray-500">
                {{ scheduling.durationMinutes }} minutes ·
                {{ Number(scheduling.price) > 0
                  ? '₦' + (Number(scheduling.price) + serviceFeeFor(scheduling.price)).toLocaleString()
                  : 'Free' }}
                <span v-if="Number(scheduling.price) > 0" class="text-gray-400">
                  (₦{{ Number(scheduling.price).toLocaleString() }} + ₦{{ serviceFeeFor(scheduling.price).toLocaleString() }} fee)
                </span>
              </p>
            </div>
            <button class="rounded-full bg-gray-50 p-2 text-gray-500" aria-label="Close" @click="scheduling = null">
              <X class="h-4 w-4" />
            </button>
          </div>

          <p class="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">Date</p>
          <UiDateField v-model="scheduleDate" placeholder="Pick a date" :default-year="new Date().getFullYear()" />

          <p class="mb-1.5 mt-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Time</p>
          <div class="grid grid-cols-4 gap-1.5">
            <button
              v-for="hour in scheduleHours"
              :key="hour"
              type="button"
              class="rounded-lg border px-1 py-1.5 text-[11px] font-bold"
              :class="scheduleHour === hour ? 'border-[#12300F] bg-[#12300F] text-white' : 'border-[#DDEBD4] bg-white text-[#3A5233]'"
              @click="scheduleHour = hour"
            >{{ String(hour).padStart(2, '0') }}:00</button>
          </div>

          <button
            type="button"
            class="mt-4 w-full rounded-xl bg-[#12300F] py-3 text-sm font-bold text-white disabled:opacity-40"
            :disabled="!scheduleDate || scheduleHour === null || bookingConsult"
            @click="confirmSchedule"
          >
            {{ bookingConsult ? 'Booking…' : `Pay ₦${(Number(scheduling.price || 0) + serviceFeeFor(scheduling.price)).toLocaleString()} and book` }}
          </button>
          <p class="mt-2 text-center text-[10px] text-gray-400">
            Refunded automatically if the session is never opened.
          </p>
        </div>
      </div>
    </Teleport>

    <!-- Symptom routing: helps someone who does not know a drug name, and escalates danger instead of guessing. -->
    <Teleport to="body">
      <div v-if="triageOpen" class="fixed inset-0 z-[230] flex items-end justify-center sm:items-center">
        <div class="absolute inset-0 bg-gray-900/50" @click="triageOpen = false" />
        <div class="relative max-h-[88vh] w-full max-w-md overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl">
          <div class="flex items-start justify-between border-b border-gray-100 px-4 py-3">
            <div>
              <p class="text-[10px] font-bold uppercase tracking-wider text-[#FF5C1A]">Not a diagnosis</p>
              <h3 class="text-sm font-black text-gray-900">What is happening?</h3>
            </div>
            <button class="rounded-full bg-gray-50 p-2 text-gray-500" aria-label="Close" @click="triageOpen = false">
              <X class="h-4 w-4" />
            </button>
          </div>

          <div class="max-h-[70vh] overflow-y-auto px-4 py-3">
            <button
              v-for="entry in triageEntries"
              :key="entry.id"
              type="button"
              class="mb-2 w-full rounded-xl border border-gray-100 bg-white p-3 text-left"
              @click="applyTriage(entry)"
            >
              <p class="text-[13px] font-bold text-[#12300F]">{{ entry.label }}</p>
              <p class="mt-0.5 text-[11px] leading-snug text-gray-500">{{ entry.hint }}</p>
            </button>
            <!-- None of the above. A list can never cover everyone, and a student who does not see their problem should not be stuck. -->
            <div class="mt-3 rounded-xl border border-[#DDEBD4] bg-[#F6FAF3] p-3">
              <p class="text-[12px] font-bold text-[#12300F]">None of these?</p>
              <p class="mt-0.5 text-[11px] leading-snug text-[#4A6B44]">
                Describe it in your own words — how long it has been going on, and anything you are already taking.
              </p>
              <textarea
                v-model="customConcern"
                rows="3"
                maxlength="400"
                placeholder="e.g. My left ear has been blocked and painful since Monday, I take loratadine daily"
                class="mt-2 w-full resize-none rounded-lg border border-[#C9E2B8] bg-white px-3 py-2 text-[12.5px] leading-relaxed outline-none focus:border-[#7FBF62]"
              />
              <div class="mt-2 flex items-center justify-between gap-2">
                <span class="text-[10px] text-[#6E8A66]">{{ customConcern.length }}/400</span>
                <button
                  type="button"
                  class="rounded-lg bg-[#12300F] px-3 py-2 text-[11px] font-bold text-white disabled:opacity-40"
                  :disabled="customConcern.trim().length < 5"
                  @click="sendCustomConcern"
                >
                  Ask a pharmacist
                </button>
              </div>
              <p class="mt-1.5 text-[10px] leading-snug text-[#6E8A66]">
                This opens a conversation with the pharmacist. If something is severe or getting worse quickly, go to a hospital instead of waiting for a reply.
              </p>
            </div>

            <p class="mt-2 text-center text-[10.5px] leading-snug text-gray-400">
              We are not diagnosing anything. A pharmacist decides what is safe; for red-flag symptoms, go to a hospital.
            </p>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- A photo in the thread, full size -->
    <Teleport to="body">
      <div v-if="viewerUrl" class="fixed inset-0 z-[240] flex items-center justify-center bg-black/85 p-4" @click="viewerUrl = null">
        <img :src="viewerUrl" alt="Attachment" class="max-h-[90vh] max-w-full rounded-lg object-contain" />
      </div>
    </Teleport>

    <!-- Chat sheet: the whole conversation, not just a send box -->
    <Teleport to="body">
      <div v-if="showChat" class="fixed inset-0 z-[260] flex items-stretch justify-center sm:items-center">
        <div class="absolute inset-0 bg-gray-900/50" @click="closeChat" />
        <div class="relative flex h-[100dvh] w-full max-w-md flex-col bg-white sm:h-[72vh] sm:rounded-2xl">
          <div class="flex items-start justify-between border-b border-gray-100 px-4 py-3">
            <div class="flex items-center gap-2.5">
              <span class="grid h-9 w-9 place-items-center rounded-full bg-[#EAF6E2] text-[#2C6B1F]">
                <MessageCircle class="h-4 w-4" />
              </span>
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider" :class="activeConversation?.consultation ? 'text-[#FF5C1A]' : 'text-emerald-600'">
                  {{ activeConversation?.consultation ? 'Paid consultation' : 'Pharmacist' }}
                </p>
                <h3 class="text-sm font-black leading-tight text-gray-900">{{ activeConversation?.subject || 'Ask before you buy' }}</h3>
                <button
                  v-if="activeConversation?.consultation?.videoRoom && activeConversation.consultation.status !== 'completed'"
                  type="button"
                  class="mt-1 inline-flex items-center gap-1 rounded-lg bg-[#0B5FFF] px-2 py-1 text-[10px] font-bold text-white disabled:opacity-50"
                  :disabled="joiningVideo"
                  @click="joinVideo"
                >
                  {{ joiningVideo ? 'Opening…' : 'Join video room' }}
                </button>
                <p v-if="activeConversation?.consultation" class="text-[9.5px] font-semibold text-[#8A5B3E]">
                  {{
                    activeConversation.consultation.refundedAt
                      ? 'Refunded — the session was not delivered'
                      : activeConversation.consultation.mode && activeConversation.consultation.mode !== 'chat'
                        ? `${activeConversation.consultation.mode === 'call' ? 'Call' : 'Visit'} · ${formatChatTime(activeConversation.consultation.scheduledAt)}${activeConversation.consultation.status === 'in_progress' ? ' · in progress' : activeConversation.consultation.status === 'completed' ? ' · completed' : ''}`
                        : `${activeConversation.consultation.minutes} min window · closes ${formatChatTime(activeConversation.consultation.expiresAt)}`
                  }}
                </p>
              </div>
            </div>
            <button class="rounded-lg p-1.5 text-gray-400" aria-label="Close" @click="closeChat"><X class="h-4 w-4" /></button>
          </div>

          <!-- Thread -->
          <div ref="chatScroll" class="flex-1 space-y-2 overflow-y-auto bg-[#FBFDF9] px-4 py-3">
            <div v-if="!activeConversation" class="mt-6 text-center">
              <p class="text-xs font-bold text-[#12300F]">Ask anything about a medicine</p>
              <p class="mx-auto mt-1 max-w-[260px] text-[11px] leading-snug text-[#6E8A66]">
                A pharmacist reads this, not a bot. They can see which medicine you opened.
              </p>
            </div>

            <template v-else>
              <div v-if="activeConversation.consultation?.mode === 'in_person' && activeConversation.consultation.checkInCode"
                class="rounded-xl border border-[#DDEBD4] bg-white p-3 text-center">
                <p class="text-[10px] font-bold uppercase tracking-wider text-[#7C9075]">Show this code at the pharmacy</p>
                <p class="mt-1 font-mono text-2xl font-black tracking-[0.3em] text-[#12300F]">
                  {{ activeConversation.consultation.checkInCode }}
                </p>
                <p class="mt-1 text-[10px] text-[#6E8A66]">
                  {{ activeConversation.consultation.checkedInAt ? 'Checked in' : 'They record your arrival with it' }}
                </p>
              </div>

              <div
                v-for="(m, i) in activeConversation.messages"
                :key="i"
                class="flex"
                :class="m.sender === 'customer' ? 'justify-end' : 'justify-start'"
              >
                <div
                  class="max-w-[78%] rounded-2xl px-3 py-2 text-[12.5px] leading-snug"
                  :class="m.sender === 'customer'
                    ? 'rounded-br-md bg-[#12300F] text-white'
                    : 'rounded-bl-md border border-[#DDEBD4] bg-white text-[#12300F]'"
                >
                  <p v-if="m.sender !== 'customer'" class="mb-0.5 text-[9.5px] font-bold uppercase tracking-wider text-emerald-600">
                    {{ m.senderName || 'Pharmacist' }}
                  </p>
                  <div v-if="m.attachments?.length" class="mb-1.5 space-y-1.5">
                    <template v-for="(a, ai) in m.attachments" :key="ai">
                      <img
                        v-if="a.type !== 'file'"
                        :src="a.url"
                        alt="Attachment"
                        class="max-h-48 w-full cursor-zoom-in rounded-lg object-cover"
                        @click.stop="openAttachment(a.url)"
                      />
                      <a
                        v-else
                        :href="a.url"
                        target="_blank"
                        rel="noopener"
                        class="flex items-center gap-1.5 rounded-lg bg-white/10 px-2 py-1.5 text-[11px] font-bold underline"
                      >
                        <FileText class="h-3.5 w-3.5" /> {{ a.name || 'Attachment' }}
                      </a>
                    </template>
                  </div>
                  <p v-if="m.body && m.body !== 'Photo'" class="whitespace-pre-wrap">{{ m.body }}</p>
                  <p class="mt-1 text-[9px] opacity-60">{{ formatChatTime(m.at) }}</p>
                </div>
              </div>
            </template>
          </div>

          <!-- Composer -->
          <div class="border-t border-gray-100 px-3 py-2.5">
            <div v-if="!activeConversation?.messages?.length && activeConversation?.status !== 'closed'" class="mb-2 flex flex-wrap gap-1.5">
              <button
                v-for="prompt in chatPrompts"
                :key="prompt"
                type="button"
                class="rounded-full border border-[#DDEBD4] bg-[#F6FAF3] px-2.5 py-1 text-[10.5px] font-semibold text-[#3A5233]"
                @click="question = prompt"
              >{{ prompt }}</button>
            </div>

            <!-- Not answering? Ping them, or call. -->
            <div
              v-if="activeConversation && activeConversation.status !== 'closed'"
              class="mb-2 rounded-xl border px-3 py-2"
              :class="awaitingPharmacyReply ? 'border-amber-200 bg-amber-50' : 'border-gray-100 bg-gray-50'"
            >
              <div class="flex items-center justify-between gap-2">
                <p class="min-w-0 text-[10.5px] leading-snug" :class="awaitingPharmacyReply ? 'font-semibold text-amber-900' : 'text-gray-500'">
                  {{ awaitingPharmacyReply
                    ? 'No reply yet. Ping the pharmacy, or call them on WhatsApp.'
                    : 'Not getting an answer? Ping the pharmacy or call them.' }}
                </p>
                <div class="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    class="rounded-lg border border-amber-300 bg-white px-2 py-1.5 text-[10.5px] font-bold text-amber-800 disabled:opacity-50"
                    :disabled="pinging"
                    @click="pingPharmacy"
                  >{{ pinging ? 'Pinging…' : 'Ping' }}</button>
                  <a
                    v-if="whatsappHref"
                    :href="whatsappHref"
                    target="_blank"
                    rel="noopener"
                    class="rounded-lg bg-[#25D366] px-2 py-1.5 text-[10.5px] font-bold text-white"
                  >WhatsApp</a>
                </div>
              </div>
              <p v-if="activeConversation?.pingCount" class="mt-1 text-[9.5px] text-amber-700">
                Pinged {{ activeConversation.pingCount }} time{{ activeConversation.pingCount === 1 ? '' : 's' }}.
              </p>
            </div>

            <div v-if="activeConversation?.status === 'closed'" class="rounded-xl border border-gray-100 bg-gray-50 px-3 py-3 text-center">
              <p class="text-[11.5px] font-bold text-gray-700">This conversation was closed by the pharmacist</p>
              <p class="mt-0.5 text-[10.5px] text-gray-500">The transcript stays here as your record.</p>
              <button
                type="button"
                class="mt-2 rounded-lg bg-[#12300F] px-3 py-2 text-[11px] font-bold text-white"
                @click="startNewQuestion"
              >Start a new question</button>
            </div>

            <div v-else>
              <!-- Uploading previews: what will be sent, before it is sent. -->
              <div v-if="pendingAttachments.length" class="mb-2 flex flex-wrap gap-1.5">
                <div v-for="(a, i) in pendingAttachments" :key="a.url" class="relative">
                  <img :src="a.url" alt="" class="h-14 w-14 rounded-lg object-cover" />
                  <button
                    type="button"
                    class="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-gray-900 text-white"
                    aria-label="Remove attachment"
                    @click="pendingAttachments.splice(i, 1)"
                  ><X class="h-3 w-3" /></button>
                </div>
              </div>

              <div v-if="showEmoji" class="mb-2 flex flex-wrap gap-1 rounded-xl bg-gray-50 p-2">
                <button
                  v-for="e in EMOJIS"
                  :key="e"
                  type="button"
                  class="grid h-8 w-8 place-items-center rounded-lg text-lg hover:bg-white"
                  @click="question += e"
                >{{ e }}</button>
              </div>

              <div class="flex items-end gap-2">
              <textarea
                v-model="question"
                rows="3"
                placeholder="Type your question…"
                class="max-h-40 min-h-[76px] flex-1 resize-none rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-[13px] leading-relaxed outline-none focus:border-emerald-500 focus:bg-white"
                @keydown.enter.exact.prevent="send()"
              />
              <button
                class="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-xl bg-emerald-600 text-white disabled:opacity-40"
                aria-label="Send"
                :disabled="sending || (question.trim().length < 5 && !pendingAttachments.length)"
                @click="send()"
              >
                <Send v-if="!sending" class="h-4 w-4" />
                <span v-else class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              </button>
              </div>

              <div class="mt-1.5 flex items-center gap-1">
                <label class="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-gray-500 hover:bg-gray-50">
                  <ImagePlus class="h-4 w-4" />
                  <input type="file" accept="image/*" class="hidden" @change="onAttach" />
                </label>
                <button
                  type="button"
                  class="grid h-8 w-8 place-items-center rounded-lg text-gray-500 hover:bg-gray-50"
                  aria-label="Emoji"
                  @click="showEmoji = !showEmoji"
                >🙂</button>
                <span v-if="uploadingAttachment" class="text-[10px] font-semibold text-gray-400">Uploading…</span>
              </div>
            </div>
            <p class="mt-1.5 text-center text-[9.5px] text-gray-400">Not for emergencies. If someone is unwell now, go to a hospital.</p>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, ArrowRight, CalendarDays, ChevronRight, CreditCard, FileText, ImagePlus, MessageCircle, Package, Plus, Search, Send, ShoppingCart, X } from 'lucide-vue-next';
import { vendors_api } from '@/api_factory/modules/vendors';
import { products_api } from '@/api_factory/modules/products';
import { GATEWAY_ENDPOINT_WITH_AUTH as api } from '@/api_factory/axios.config';
import { useCart } from '@/composables/modules/cart';
import { useGroupOrder } from '@/composables/modules/group-order';
import { useUser as useAuthUser } from '@/composables/modules/auth/user';
import { useCustomToast } from '@/composables/core/useCustomToast';
import { useRealtimeSocket } from '@/composables/core/useRealtimeSocket';
import UiDateField from '@/components/ui/DateField.vue';

const route = useRoute();
const router = useRouter();
const cart = useCart();
const { groupOrder, activeCode: activeGroupCode, syncWithCart: syncGroupWithCart } = useGroupOrder();
const { showToast } = useCustomToast();

const vendor = ref<any>(null);
const products = ref<any[]>([]);
const loading = ref(true);
const activeCategory = ref('All');
const prescriptionImage = ref('');
const uploading = ref(false);
const rxPreviewOpen = ref(false);

const removePrescription = () => {
  prescriptionImage.value = '';
  localStorage.removeItem('errandr_prescription_image');
};
const showChat = ref(false);
const question = ref('');
const sending = ref(false);

const cartCount = computed(() =>
  cart.allVendorIds.value.reduce((n: number, id: string) => {
    const stats: any = cart.getVendorStats(id);
    return n + (stats?.packs || []).reduce((m: number, pk: any) =>
      m + (pk.items || []).reduce((k: number, it: any) => k + (it.quantity || 1), 0), 0);
  }, 0),
);

const cartTotal = computed(() =>
  cart.allVendorIds.value.reduce((n: number, id: string) => {
    const stats: any = cart.getVendorStats(id);
    return n + (Number(stats?.subtotal) || 0);
  }, 0),
);

const goToCart = () => router.push('/pharmacy/checkout');

const needsRx = (p: any) => p.requiresPrescription === true || p.prescriptionType === 'pom' || p.prescriptionType === 'controlled';

const categories = computed(() => {
  const set = new Set<string>(products.value.map((p) => String(p.category || 'Pharmacy')));
  return ['All', ...Array.from(set)];
});

/* ── Routing by symptom, not by drug name ──────────────────────────────────
   A student knows "I have malaria", not "artemether-lumefantrine". These lanes filter the shelf to what a pharmacist would start with, and
   each carries the signs that mean "stop, go to hospital". No entry names a diagnosis or a medicine as a conclusion.
   --------------------------------------------------------------------------- */
const quickLane = ref<string | null>(null);
/* Free-text search across the shelf — nobody should scroll to find paracetamol. */
const medSearch = ref('');
const triageOpen = ref(false);
const laneNotice = ref('');

/** LUTH is the teaching hospital on the CMUL campus; directions, not a phone tree. */
const hospitalDirections = 'https://www.google.com/maps/search/?api=1&query=LUTH+Idi-Araba+Lagos';
const triageEntry = ref<any>(null);
/* A free-text concern for anything the list does not cover. It goes straight into the pharmacist thread. */
const customConcern = ref('');

const sendCustomConcern = () => {
  const text = customConcern.value.trim();
  if (text.length < 5) return;
  triageOpen.value = false;
  question.value = text;
  customConcern.value = '';
  // The thread is opened without a product: this is a symptom question, not a question about one box.
  nextTick(() => openChat());
};

const fastLanes = [
  { id: 'ec', label: 'Emergency contraception', keywords: ['contracept', 'levonorgestrel', 'emergency'], notice: 'Most effective the sooner it is taken. A pharmacist will confirm the right option privately.' },
  { id: 'pep', label: 'PEP after exposure', keywords: ['pep', 'hiv', 'antiretroviral'], notice: 'PEP must start within 72 hours. Tell the pharmacist in chat now — do not wait for a delivery.' },
  { id: 'malaria', label: 'Malaria treatment', keywords: ['malaria', 'artemether', 'act', 'artesunate'], notice: 'Malaria needs a test. A pharmacist will ask about symptoms and may refer you for a rapid test.' },
  { id: 'pain', label: 'Pain or injury', keywords: ['paracetamol', 'ibuprofen', 'diclofenac', 'pain'], notice: 'For pain relief while you arrange care. Severe or sudden pain is not a delivery problem.' },
  { id: 'breath', label: 'Breathing or allergy', keywords: ['salbutamol', 'inhaler', 'asthma', 'antihistamine', 'cetirizine', 'loratadine'], notice: 'If breathing is difficult now, go to a hospital — do not order and wait.' },
];

const triageEntries = [
  { id: 'fever', label: 'Fever, chills, body ache', hint: 'Common around exam season. May need a malaria test.',
    keywords: ['malaria', 'paracetamol', 'artemether'],
    redFlags: ['Confusion or unusual sleepiness', 'Stiff neck or rash that does not fade', 'Fever above 39°C that will not come down'] },
  { id: 'stomach', label: 'Stomach pain, vomiting, diarrhoea', hint: 'Fluids first. Some causes need a clinician.',
    keywords: ['ors', 'oral rehydration', 'zinc', 'antacid', 'omeprazole'],
    redFlags: ['Blood in stool or vomit', 'Unable to keep water down for hours', 'Pain that is severe or one-sided'] },
  { id: 'pain', label: 'Headache, cramps, injury pain', hint: 'Relief while you arrange care.',
    keywords: ['paracetamol', 'ibuprofen', 'diclofenac'],
    redFlags: ['Worst headache of your life', 'Weakness on one side or slurred speech', 'Pain after a fall with swelling'] },
  { id: 'allergy', label: 'Rash, itching, sneezing', hint: 'Antihistamines help mild reactions.',
    keywords: ['antihistamine', 'cetirizine', 'loratadine', 'hydrocortisone'],
    redFlags: ['Swelling of lips, tongue or throat', 'Difficulty breathing', 'Dizziness or collapse'] },
  { id: 'sexual', label: 'Sexual health, contraception', hint: 'Handled privately by a pharmacist.',
    keywords: ['contracept', 'levonorgestrel', 'condom', 'pep', 'hiv'],
    redFlags: ['Possible exposure within 72 hours (PEP window)', 'Pain or bleeding you are worried about'] },
  { id: 'breath', label: 'Wheeze, tight chest, asthma', hint: 'Relievers are time-critical.',
    keywords: ['salbutamol', 'inhaler', 'asthma', 'prednisolone'],
    redFlags: ['Cannot finish a sentence', 'Lips or fingertips turning blue', 'Reliever not working'] },
  { id: 'skin', label: 'Wound, boil, skin infection', hint: 'Dressings and antiseptics; some need antibiotics from a clinician.',
    keywords: ['antiseptic', 'bandage', 'plaster', 'wound', 'mupirocin'],
    redFlags: ['Spreading redness or red streaks', 'Pus with fever', 'Deep or dirty wound'] },
];

const laneKeywords = computed(() => {
  if (triageEntry.value) return triageEntry.value.keywords as string[];
  const lane = fastLanes.find((l) => l.id === quickLane.value);
  return lane ? lane.keywords : [];
});

const applyLane = (lane: any) => {
  quickLane.value = quickLane.value === lane.id ? null : lane.id;
  triageEntry.value = null;
  laneNotice.value = quickLane.value ? lane.notice : '';
};

const applyTriage = (entry: any) => {
  triageEntry.value = entry;
  quickLane.value = null;
  triageOpen.value = false;
  laneNotice.value = entry.redFlags?.length
    ? `Go to a hospital now if: ${entry.redFlags.join('; ')}.`
    : '';
};

const filtered = computed(() => {
  let list = activeCategory.value === 'All'
    ? products.value
    : products.value.filter((p) => String(p.category || 'Pharmacy') === activeCategory.value);

  const keywords = laneKeywords.value;
  if (keywords.length) {
    list = list.filter((p) => {
      const haystack = `${p.name || ''} ${p.description || ''} ${p.category || ''}`.toLowerCase();
      return keywords.some((k) => haystack.includes(k));
    });
  }

  /*
   * Search covers everything a student might type: the brand, what it treats, the strength, the NAFDAC number. Searching only the name means 'malaria' finds nothing
   * if the box says 'Coartem'.
   */
  const term = medSearch.value.trim().toLowerCase();
  if (term) {
    const words = term.split(/\s+/).filter(Boolean);
    list = list.filter((p) => {
      const strengths = (p.variants || []).map((v: any) => v.label).join(' ');
      const haystack = `${p.name || ''} ${p.description || ''} ${p.category || ''} ${strengths} ${p.nafdacNumber || ''}`.toLowerCase();
      return words.every((word) => haystack.includes(word));
    });
  }

  return [...list].sort((a: any, b: any) => {
    // In a time-critical lane, what is actually in stock comes first.
    const aIn = inStock(a) ? 0 : 1;
    const bIn = inStock(b) ? 0 : 1;
    return aIn - bIn;
  });
});

const onPrescription = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  uploading.value = true;
  try {
    const form = new FormData();
    form.append('file', file);
    const res = await api.post('/uploads/image', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    prescriptionImage.value = res?.data?.url || res?.data?.secure_url || '';
    showToast({ title: 'Attached', message: 'A pharmacist will review it before dispatch.', toastType: 'success' } as any);
  } catch {
    showToast({ title: 'Upload failed', message: 'Try again, or send it in chat.', toastType: 'error' } as any);
  } finally {
    uploading.value = false;
  }
};

const { confirm } = useConfirmModal();

const selected = ref<any>(null);
const detailsQty = ref(1);

/* ── Pack or loose ─────────────────────────────────────────────────────────
   A pharmacy sells a pack of 20 tablets, or five tablets from it. Which one a student wants is a choice on the medicine, not a separate
   listing, so the sheet switches between them and the cart carries the unit it was bought in.
   --------------------------------------------------------------------------- */
const supportsLoose = (p: any) => Boolean(p?.allowLooseSale) && Number(p?.unitsPerPack) > 1;

const minLoose = (p: any) => Math.max(1, Number(p?.minLooseQty) || 1);

const looseUnitLabel = (p: any) => {
  const raw = String(p?.looseUnitLabel || p?.saleUnit || 'unit').toLowerCase();
  return raw === 'pack' ? 'unit' : raw;
};

const loosePrice = (p: any) => {
  const declared = Number(p?.looseUnitPrice) || 0;
  if (declared > 0) return declared;
  const units = Math.max(1, Number(p?.unitsPerPack) || 1);
  return Math.max(1, Math.round((Number(p?.price) || 0) / units));
};

/* A medicine with strengths: each is a real option with its own price and stock. */
const selectedVariant = ref<any>(null);

const hasVariants = (p: any) => Array.isArray(p?.variants) && p.variants.length > 0;

const lowestVariantPrice = (p: any) => {
  const prices = (p?.variants || []).map((v: any) => Number(v.price) || 0).filter((n: number) => n > 0);
  return prices.length ? Math.min(...prices) : Number(p?.price) || 0;
};

const variantStock = (p: any, v: any) => {
  if (!v) return inStock(p);
  if (v.stockUnits === null || v.stockUnits === undefined) return true;
  return Number(v.stockUnits) > 0;
};

const purchaseMode = ref<'pack' | 'loose'>('pack');

const inStock = (p: any) => {
  if (!p) return false;
  // Strength products keep their counts per strength; the parent figure is not the shelf.
  if (Array.isArray(p.variants) && p.variants.length) {
    return p.variants.some((v: any) => v.stockUnits === null || v.stockUnits === undefined || Number(v.stockUnits) > 0);
  }
  const units = p.stockUnits;
  if (units !== null && units !== undefined && Number(units) >= 0 && Number(units) <= 0) return false;
  if ((units === null || units === undefined) && p.trackStock && Number(p.stockQuantity) <= 0) return false;
  if (p.isAvailable === false || p.isActive === false) return false;
  return true;
};

const maxPerOrder = (p: any) => Math.max(1, Number(p.maxQuantityPerOrder || p.maxPortionsPerOrder || 10));

const openDetails = (p: any) => {
  selected.value = p;
  detailsQty.value = 1;
  purchaseMode.value = 'pack';
  selectedVariant.value = hasVariants(p) ? (p.variants.find((v: any) => variantStock(p, v)) || p.variants[0]) : null;
};

const addFromDetails = async () => {
  if (!selected.value) return;
  await add(selected.value, detailsQty.value, purchaseMode.value, selectedVariant.value);
  selected.value = null;
};

const add = async (p: any, qty = 1, mode: 'pack' | 'loose' = 'pack', variant: any = null) => {
  /*
   * The cart holds one store at a time unless a group order is active. Adding a medicine used to fail silently with a toast while a restaurant basket sat
   * in the cart — and that basket then showed up on the pharmacy checkout. Offer the swap instead of a dead end.
   */
  const inOpenGroupOrder = Boolean(activeGroupCode.value && (!groupOrder.value || groupOrder.value.status === 'open'));
  const otherVendors = cart.allVendorIds.value.filter((id: string) => id !== vendor.value?._id);
  if (otherVendors.length && !inOpenGroupOrder) {
    const swap = await confirm({
      title: 'Start a pharmacy basket?',
      message: 'Your cart has items from another store. Adding this medicine will clear them.',
      confirmText: 'Clear and add',
      cancelText: 'Keep my cart',
      variant: 'warning',
    });
    if (!swap) return;
    otherVendors.forEach((id: string) => cart.clearCart(id));
  }

  cart.addItem({
    vendorId: vendor.value._id,
    vendorName: vendor.value?.storeName || '',
    productId: p._id,
    // The strength travels in the line name so the cart, the pharmacist and the receipt all read the same thing.
    name: variant ? `${p.name} — ${variant.label}` : p.name,
    price: variant ? Number(variant.price) || 0 : mode === 'loose' ? loosePrice(p) : p.price,
    variant: variant?.label || '',
    quantity: qty,
    unit: mode === 'loose' ? looseUnitLabel(p) : 'pack',
    unitsPerPack: Number(p.unitsPerPack) || 1,
    image: p.image || (Array.isArray(p.images) ? p.images[0] : '') || '',
    customizations: [],
    /*
     * Carry the pharmacy flags into the cart.
     *
     * Without them the cart cannot tell that this basket contains a prescription-only medicine, so it never asks for the
     * prescription and the order is refused by the API at payment. That is the failure students were hitting.
     */
    requiresPrescription: Boolean(p.requiresPrescription),
    prescriptionType: p.prescriptionType || 'otc',
    minimumAge: p.minimumAge ?? null,
    isColdChain: Boolean(p.isColdChain),
  } as any);
  if (inOpenGroupOrder) {
    setTimeout(() => syncGroupWithCart(vendor.value?._id), 100);
  }
  showToast({ title: 'Added', message: `${p.name} in your cart`, toastType: 'success' } as any);
};

const chatProduct = ref<any>(null);

/**
 * What a person actually says at a pharmacy counter.
 *
 * A blank box produces "hi" or nothing at all. Tapping a real question lowers the effort and gives the pharmacist a message
 * they can answer in one reply instead of three.
 */
const chatPrompts = computed(() => {
  const name = chatProduct.value?.name ? chatProduct.value.name : 'this medicine';
  const short = String(name).split(/[(\u2013-]/)[0].trim();
  const prompts = [
    `Can I take ${short} with my malaria drugs?`,
    `Is ${short} safe while pregnant or breastfeeding?`,
    'How many times a day should I take it?',
    'What side effects should I expect?',
  ];
  const rx = chatProduct.value?.requiresPrescription
    || chatProduct.value?.prescriptionType === 'pom'
    || chatProduct.value?.prescriptionType === 'controlled';
  if (rx) prompts.unshift(`Will you accept my prescription for ${short}?`);
  if (chatProduct.value?.minimumAge) prompts.push(`Can someone under ${chatProduct.value.minimumAge} take it?`);
  return prompts.slice(0, 4);
});

/* ── Pharmacist conversation ────────────────────────────────────────────────
   A reply used to arrive with nowhere to read it: the sheet could only start a question, so every message began a new thread and
   the student never saw the answer. This keeps the thread, shows it, and tells the student it is unread.
   --------------------------------------------------------------------------- */
const chatScroll = ref<HTMLElement | null>(null);

const formatChatTime = (value: any) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const sameDay = date.toDateString() === new Date().toDateString();
  return sameDay
    ? date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

/* ── Sign-in gate ──────────────────────────────────────────────────────────
   A guest can browse the shelf; they cannot start a conversation, book a consultation or ping a pharmacy, because all three are attached to a person.
   Rather than a dead tap, they get one sentence and a way in, and the page they were on is restored after they sign in.
   --------------------------------------------------------------------------- */
const authPrompt = ref(false);
const pendingAction = ref('');

const requireAuth = (what: string): boolean => {
  const { token } = useAuthUser();
  if (token?.value) return true;
  pendingAction.value = what;
  authPrompt.value = true;
  return false;
};

const goToAuth = (path: '/auth/login' | '/auth/register') => {
  if (import.meta.client) {
    sessionStorage.setItem('erranders_return_to', route.fullPath);
  }
  authPrompt.value = false;
  navigateTo(path);
};

/* ── Paid consultations ─────────────────────────────────────────────────────
   The pharmacy sets what a block of its pharmacist's time costs; the student buys it before the thread opens. Free offerings still create a
   real consultation, because a pharmacy may use this as a service rather than a product.
   --------------------------------------------------------------------------- */
const offerings = ref<any[]>([]);
/* The platform fee added at checkout. Shown before payment, never buried in the pharmacist's price. */
const consultationFeeRule = ref<{ type: 'flat' | 'percentage'; value: number }>({ type: 'flat', value: 150 });

/** The fee for a given price, using whatever rule the platform is configured with. */
const serviceFeeFor = (price: number) => {
  const value = Math.max(0, Number(consultationFeeRule.value.value) || 0);
  if (consultationFeeRule.value.type === 'percentage') {
    return Math.round((Math.max(0, Number(price) || 0) * Math.min(100, value)) / 100);
  }
  return (Number(price) || 0) > 0 ? value : 0;
};

const loadConsultationFees = async () => {
  try {
    const res = await api.get('/consultations/fees');
    const data = res?.data || {};
    consultationFeeRule.value = {
      type: data.type === 'percentage' ? 'percentage' : 'flat',
      value: Number(data.value ?? data.serviceFee ?? 150) || 0,
    };
  } catch {
    // keep the default; the backend still charges the configured amount
  }
};
const allConsultsOpen = ref(false);
const consultSearch = ref('');

/* The hero shows three; a pharmacy with ten gets a list, not a wall. */
const topOfferings = computed(() => offerings.value.slice(0, 3));
const cheapestConsultPrice = computed(() => {
  const prices = offerings.value.map((o: any) => Number(o.price) + serviceFeeFor(o.price)).filter((n: number) => n > 0);
  return prices.length ? Math.min(...prices) : null;
});
const filteredOfferings = computed(() => {
  const term = consultSearch.value.trim().toLowerCase();
  if (!term) return offerings.value;
  return offerings.value.filter((o: any) => `${o.title} ${o.description || ''}`.toLowerCase().includes(term));
});

const loadOfferings = async () => {
  try {
    const res = await api.get(`/consultations/public/${vendor.value?._id}`);
    offerings.value = res?.data || [];
  } catch {
    offerings.value = [];
  }
};

const bookingConsult = ref<string | null>(null);
/* A consultation costs money and creates a session, so the tap is not instant. This drives the overlay and the row spinner. */
const confirmingConsult = ref<string | null>(null);
/* ── When the pharmacy goes quiet ──────────────────────────────────────────
   A chat that nobody answers should not be a dead end: the customer can ping the pharmacy (their WhatsApp, rate-limited) or call them directly. The
   phone number is only exposed to a customer who already has a thread with that pharmacy.
   --------------------------------------------------------------------------- */
const pharmacyContact = ref<any>(null);
const pinging = ref(false);

const loadContact = async (conversation: any) => {
  if (!conversation?._id) return;
  try {
    const res = await api.get(`/pharmacy-chat/${conversation._id}/contact`);
    pharmacyContact.value = res?.data || null;
  } catch {
    pharmacyContact.value = null;
  }
};

/** True when the last word in the thread is the customer's and it is more than ten minutes old. */
const awaitingPharmacyReply = computed(() => {
  const conversation = activeConversation.value;
  if (!conversation?.messages?.length) return false;
  const last = conversation.messages[conversation.messages.length - 1];
  if (last.sender === 'pharmacist') return false;
  const lastCustomer = [...conversation.messages].reverse().find((m: any) => m.sender === 'customer');
  if (!lastCustomer?.at) return false;
  return Date.now() - new Date(lastCustomer.at).getTime() > 10 * 60 * 1000;
});

const whatsappHref = computed(() => {
  const digits = pharmacyContact.value?.phone;
  if (!digits) return '';
  const subject = encodeURIComponent(
    `Hello ${pharmacyContact.value?.pharmacyName || 'pharmacy'}, I asked about ${activeConversation.value?.subject || 'a medicine'} on Erranders and have not had a reply.`,
  );
  return `https://wa.me/${digits}?text=${subject}`;
});

const pingPharmacy = async () => {
  if (!activeConversation.value?._id || pinging.value) return;
  pinging.value = true;
  try {
    const res = await api.post(`/pharmacy-chat/${activeConversation.value._id}/ping`);
    if ((res as any)?.type === 'ERROR') {
      showToast({ title: 'Could not ping', message: (res as any)?.data?.message || 'Try again shortly.', toastType: 'error' } as any);
      return;
    }
    activeConversation.value = {
      ...activeConversation.value,
      pingCount: res?.data?.pingCount ?? (Number(activeConversation.value.pingCount || 0) + 1),
      lastPingAt: new Date().toISOString(),
      messages: [
        ...(activeConversation.value.messages || []),
        { sender: 'bot', senderName: 'Errander', body: 'You pinged the pharmacy — they have been notified on WhatsApp.', at: new Date().toISOString() },
      ],
    };
    showToast({ title: 'Pharmacy notified', message: 'They have been pinged on WhatsApp.', toastType: 'success' } as any);
  } catch (error: any) {
    showToast({ title: 'Could not ping', message: error?.response?.data?.message || 'Try again in a moment.', toastType: 'error' } as any);
  } finally {
    pinging.value = false;
  }
};

const cardPrompt = ref<any>(null);   // { offering, amount, scheduledAt }
const startingCard = ref(false);

/** Pay by card: start a Paystack transaction and leave the app for its checkout page. */
const payByCard = async () => {
  if (!cardPrompt.value || startingCard.value) return;
  startingCard.value = true;
  try {
    const res = await api.post(`/consultations/${cardPrompt.value.offering._id}/card-checkout`, {
      scheduledAt: cardPrompt.value.scheduledAt,
      callbackBase: window.location.origin,
    });
    if ((res as any)?.type === 'ERROR') {
      throw { response: { data: (res as any)?.data } };
    }
    const url = res?.data?.authorizationUrl;
    if (!url) throw new Error('no url');
    window.location.href = url;
  } catch (error: any) {
    showToast({
      title: 'Could not start payment',
      message: error?.response?.data?.message || 'Try again in a moment.',
      toastType: 'error',
    } as any);
    startingCard.value = false;
  }
};

const scheduling = ref<any>(null);
const scheduleDate = ref<string | null>(null);
const scheduleHour = ref<number | null>(null);
const scheduleHours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];

const confirmSchedule = async () => {
  if (!scheduling.value || !scheduleDate.value || scheduleHour.value === null) return;
  const when = new Date(`${scheduleDate.value}T${String(scheduleHour.value).padStart(2, '0')}:00:00`);
  await performBooking(scheduling.value, when.toISOString());
  if (!bookingConsult.value) scheduling.value = null;
};

const bookConsultation = async (offering: any) => {
  if (!requireAuth('book this consultation')) return;
  // The sheet for a call or visit opens instantly; a chat booking hits the API, and that is where the overlay matters.

  // A call or a visit needs a time first; only chat starts immediately.
  if (String(offering?.mode || 'chat') !== 'chat') {
    scheduling.value = offering;
    scheduleDate.value = null;
    scheduleHour.value = null;
    return;
  }
  await performBooking(offering);
};

const performBooking = async (offering: any, scheduledAt?: string) => {
  if (bookingConsult.value) return;
  bookingConsult.value = offering._id;
  confirmingConsult.value = offering._id;
  try {
    const res = await api.post(`/consultations/${offering._id}/book`, scheduledAt ? { scheduledAt } : {});

    /*
     * The shared axios interceptor resolves failed requests as `{ type: 'ERROR', ...response }` rather than throwing, so a catch block never sees a 400.
     * Inspect the shape: this is what silently swallowed the wallet shortfall and left only the toast.
     */
    if ((res as any)?.type === 'ERROR') {
      const failure: any = (res as any)?.data || {};
      if (failure.code === 'insufficient_funds' || String(failure.message || '').includes('wallet does not cover')) {
        cardPrompt.value = { offering, amount: Number(failure.amount || offering?.price || 0), scheduledAt };
        return;
      }
      showToast({ title: 'Could not start', message: failure.message || 'Try again, or ask a free question.', toastType: 'error' } as any);
      return;
    }

    const conversation = res?.data;
    if (conversation?._id) {
      conversations.value = [conversation, ...conversations.value.filter((c: any) => String(c._id) !== String(conversation._id))];
      activeConversation.value = conversation;
      showChat.value = true;
      startChatPolling();
      nextTick(() => {
        if (chatScroll.value) chatScroll.value.scrollTop = chatScroll.value.scrollHeight;
      });
      showToast({ title: 'Consultation started', message: 'A pharmacist has been notified.', toastType: 'success' } as any);
    }
  } catch (error: any) {
    const data = error?.response?.data;
    if (data?.code === 'insufficient_funds' || String(data?.message || '').includes('wallet does not cover')) {
      // Money may still exist; it just is not in the wallet.
      cardPrompt.value = { offering, amount: Number(data?.amount || offering?.price || 0), scheduledAt };
      return;
    }
    showToast({
      title: 'Could not start',
      message: data?.message || 'Try again, or ask a free question.',
      toastType: 'error',
    } as any);
  } finally {
    bookingConsult.value = null;
    confirmingConsult.value = null;
  }
};

const conversations = ref<any[]>([]);
const activeConversation = ref<any>(null);
const unreadTotal = ref(0);
let chatPoll: any = null;

const pharmacyInitials = computed(() => {
  const name = String(vendor.value?.storeName || 'Pharmacy').trim();
  return name.split(/\s+/).slice(0, 2).map((part: string) => part[0]?.toUpperCase() || '').join('') || 'P';
});

/* ── Live delivery ──────────────────────────────────────────────────────────
   Polling stays as a safety net, but a reply should not wait seven seconds. The same /realtime socket the rest of the app uses
   carries pharmacy messages, so an open thread appends immediately and a closed one raises the badge.
   --------------------------------------------------------------------------- */
const { socket, connectSocket } = useRealtimeSocket();

const onRealtimePharmacyMessage = (payload: any) => {
  if (!payload?.conversationId) return;

  const isOpenThread = showChat.value && String(activeConversation.value?._id) === String(payload.conversationId);

  if (isOpenThread) {
    activeConversation.value = {
      ...(activeConversation.value || {}),
      ...payload,
      messages: payload.messages || activeConversation.value?.messages || [],
    };
    markConversationRead(activeConversation.value);
    nextTick(() => {
      if (chatScroll.value) chatScroll.value.scrollTop = chatScroll.value.scrollHeight;
    });
    return;
  }

  // Not looking at it: make the unread state true without another round trip.
  unreadTotal.value += 1;
  const existing = conversations.value.find((c: any) => String(c._id) === String(payload.conversationId));
  if (existing) {
    existing.unread = Number(existing.unread || 0) + 1;
    existing.lastMessageAt = payload.at;
  } else {
    conversations.value.unshift({ ...payload, _id: payload.conversationId, unread: 1 });
  }

  showToast({
    title: 'A pharmacist replied',
    message: String(payload?.message?.body || '').slice(0, 120),
    toastType: 'info',
    action: () => openChat(),
  } as any);
};

const onRealtimePharmacyClosed = (payload: any) => {
  if (!payload?.conversationId) return;

  const matchesActive = String(activeConversation.value?._id) === String(payload.conversationId);
  const existing = conversations.value.find((c: any) => String(c._id) === String(payload.conversationId));
  if (existing) {
    existing.status = 'closed';
    if (payload.message) existing.messages = [...(existing.messages || []), payload.message];
  }
  if (matchesActive && activeConversation.value) {
    activeConversation.value = {
      ...activeConversation.value,
      status: 'closed',
      messages: payload.message
        ? [...(activeConversation.value.messages || []), payload.message]
        : activeConversation.value.messages,
    };
    nextTick(() => {
      if (chatScroll.value) chatScroll.value.scrollTop = chatScroll.value.scrollHeight;
    });
  }

  showToast({
    title: 'Conversation closed',
    message: 'The pharmacist has closed this conversation. Start a new question if you still need help.',
    toastType: 'info',
  } as any);
};

const bindRealtime = (sock: any) => {
  if (!sock) return;
  sock.off('pharmacy:message', onRealtimePharmacyMessage);
  sock.on('pharmacy:message', onRealtimePharmacyMessage);
  sock.off('pharmacy:closed', onRealtimePharmacyClosed);
  sock.on('pharmacy:closed', onRealtimePharmacyClosed);
};

watch(socket, (sock) => bindRealtime(sock), { immediate: true });

const loadConversations = async () => {
  const { token } = useAuthUser();
  if (!token?.value) return; // no session, no threads — and no 401
  try {
    const res = await api.get('/pharmacy-chat/mine');
    const body = res?.data || {};
    const list = Array.isArray(body) ? body : body.conversations || [];
    conversations.value = list;
    unreadTotal.value = Array.isArray(body) ? 0 : Number(body.unread || 0);
  } catch {
    // Silence: a missing badge must never stop someone ordering.
  }
};

const markConversationRead = async (conversation: any) => {
  if (!conversation?._id) return;
  try {
    await api.post(`/pharmacy-chat/${conversation._id}/read`);
    conversation.unread = 0;
    unreadTotal.value = Math.max(0, unreadTotal.value - 1);
  } catch {
    // best effort
  }
};

const startChatPolling = () => {
  stopChatPolling();
  chatPoll = setInterval(async () => {
    if (!showChat.value) return;
    if (!activeConversation.value?._id) return;
    try {
      const res = await api.get('/pharmacy-chat/mine');
      const body = res?.data || {};
      const list = Array.isArray(body) ? body : body.conversations || [];
      const fresh = list.find((c: any) => String(c._id) === String(activeConversation.value._id));
      if (fresh) {
        activeConversation.value = fresh;
        await nextTick();
        if (chatScroll.value) chatScroll.value.scrollTop = chatScroll.value.scrollHeight;
      }
      unreadTotal.value = Array.isArray(body) ? 0 : Number(body.unread || 0);
    } catch {
      // keep the last known thread
    }
  }, 7000);
};

const stopChatPolling = () => {
  if (chatPoll) clearInterval(chatPoll);
  chatPoll = null;
};

/**
 * From the medicine sheet into the conversation.
 *
 * The sheet sits above the chat (z-210 vs z-200), so opening the thread while it was still mounted put the conversation behind the medicine. Closing it
 * first is the whole fix; the product is passed along so the question is drafted about that medicine.
 */
const joiningVideo = ref(false);

/**
 * The room link is signed per person by the backend, so the token cannot be swapped between the pharmacist and the student. Opening it in a new tab keeps the
 * conversation visible underneath.
 */
const joinVideo = async () => {
  if (!activeConversation.value?._id || joiningVideo.value) return;
  joiningVideo.value = true;
  try {
    const res = await api.get(`/consultations/${activeConversation.value._id}/join`);
    const url = res?.data?.url;
    if (url) window.open(url, '_blank', 'noopener');
    else showToast({ title: 'Video unavailable', message: 'The room link is missing for this session.', toastType: 'error' } as any);
  } catch (error: any) {
    showToast({ title: 'Could not open the room', message: error?.response?.data?.message || 'Try again.', toastType: 'error' } as any);
  } finally {
    joiningVideo.value = false;
  }
};

const askAboutSelected = () => {
  const product = selected.value;
  selected.value = null;
  nextTick(() => openChat(product));
};

const openChat = (product?: any) => {
  if (!requireAuth('chat with a pharmacist')) return;
  chatProduct.value = product || null;
  showChat.value = true;

  /*
   * One thread per medicine.
   *
   * Everything used to fold into whichever conversation with this pharmacy was newest, so a question about amoxicillin and an answer
   * about paracetamol shared a page and the pharmacist lost track of which was which. A thread belongs to a product now: opening the
   * same medicine returns its conversation, opening a different one starts a fresh instance. The general button (no product) keeps
   * its own thread, separate from every medicine.
   *
   * A closed thread is not reopened — a closed conversation is history, and a new question deserves a new one.
   */
  const productKey = product?._id ? String(product._id) : null;
  const existing = conversations.value
    .filter((c: any) => String(c.vendor) === String(vendor.value?._id))
    .filter((c: any) => c.status !== 'closed')
    .filter((c: any) => {
      const threadProduct = c.product ? String(c.product?._id || c.product) : null;
      return productKey ? threadProduct === productKey : threadProduct === null;
    })
    .sort((a: any, b: any) => new Date(b.lastMessageAt || 0).getTime() - new Date(a.lastMessageAt || 0).getTime())[0];

  activeConversation.value = existing || null;
  if (existing) {
    markConversationRead(existing);
    loadContact(existing);
    nextTick(() => {
      if (chatScroll.value) chatScroll.value.scrollTop = chatScroll.value.scrollHeight;
    });
  }

  if (product && !existing) {
    question.value = `I'd like to ask about ${product.name} — is it right for me?`;
  }

  startChatPolling();
};

const startNewQuestion = () => {
  activeConversation.value = null;
  chatProduct.value = null;
  question.value = '';
};

const closeChat = () => {
  showChat.value = false;
  stopChatPolling();
};

const pendingAttachments = ref<Array<{ url: string; type: 'image'; name?: string }>>([]);
const uploadingAttachment = ref(false);
const showEmoji = ref(false);
const EMOJIS = ['🙂', '😷', '🤒', '💊', '🩺', '📷', '👍', '🙏', '😊', '😕', '✅', '⚠️'];

const viewerUrl = ref<string | null>(null) as any;
const openAttachment = (url: string) => {
  viewerUrl.value = url;
};

/** Upload one photo. The URL is what travels with the message; the file never sits in the conversation document. */
const onAttach = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showToast({ title: 'Not an image', message: 'Send a photo of the medicine, the box or the prescription.', toastType: 'error' } as any);
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    showToast({ title: 'Too large', message: 'Photos need to be under 10MB.', toastType: 'error' } as any);
    return;
  }

  uploadingAttachment.value = true;
  try {
    const form = new FormData();
    form.append('file', file);
    const res = await api.post('/uploads/image', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    const url = res?.data?.url || res?.data?.secure_url;
    if (!url) throw new Error('no url');
    pendingAttachments.value.push({ url, type: 'image', name: file.name });
  } catch {
    showToast({ title: 'Upload failed', message: 'Try again, or describe it in words.', toastType: 'error' } as any);
  } finally {
    uploadingAttachment.value = false;
  }
};

const send = async () => {
  if (activeConversation.value?.status === 'closed') return;
  const text = question.value.trim();
  const attachments = [...pendingAttachments.value];
  if (text.length < 5 && attachments.length === 0) return;
  sending.value = true;
  try {
    if (activeConversation.value?._id) {
      const res = await api.post(`/pharmacy-chat/${activeConversation.value._id}/messages`, { message: text, attachments });
      if ((res as any)?.type === 'ERROR') {
        showToast({ title: 'Could not send', message: (res as any)?.data?.message || 'Try again.', toastType: 'error' } as any);
        return;
      }
      activeConversation.value = res?.data || activeConversation.value;
      question.value = '';
      pendingAttachments.value = [];
      showEmoji.value = false;
    } else {
      const res = await api.post('/pharmacy-chat', { vendorId: vendor.value._id, message: text, productId: chatProduct.value?._id, attachments });
      activeConversation.value = res?.data || null;
      question.value = '';
      pendingAttachments.value = [];
      showEmoji.value = false;
      chatProduct.value = null;
      await loadConversations();
    }
    showToast({ title: 'Sent', message: 'A pharmacist will reply here.', toastType: 'success' } as any);
  } catch (error: any) {
    if (error?.response?.status === 401) {
      // The session lapsed while the sheet was open: ask, do not scold.
      pendingAction.value = 'send your question';
      authPrompt.value = true;
      return;
    }
    showToast({
      title: 'Could not send',
      message: error?.response?.data?.message || 'Check your connection and try again.',
      toastType: 'error',
    } as any);
  } finally {
    sending.value = false;
  }
};

onBeforeUnmount(() => {
  stopChatPolling();
  socket.value?.off('pharmacy:message', onRealtimePharmacyMessage);
});

onMounted(async () => {
  // Thread loads in parallel: a badge should appear without waiting for the shelf.
  loadConversations();
  connectSocket();
  try {
    const id = String(route.params.id);
    const [v, p] = await Promise.all([vendors_api.getById(id), products_api.getByVendor(id)]);
    vendor.value = v?.data || v;
    products.value = p?.data || [];
    await loadOfferings();
    await loadConsultationFees();
  } catch {
    showToast({ title: 'Could not load', message: 'This pharmacy is unavailable', toastType: 'error' } as any);
  } finally {
    loading.value = false;
  }
});
</script>
