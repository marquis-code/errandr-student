<template>
  <div class="christmas-gift" aria-hidden="true">
    <div class="gift-shadow" />
    <div class="gift-box" />
    <div class="gift-lid" />
    <div class="gift-ribbon-v" />
    <div class="gift-ribbon-h" />
    <div class="gift-bow gift-bow-left" />
    <div class="gift-bow gift-bow-right" />
    <div class="gift-tag">25</div>
  </div>
</template>

<style scoped>
.christmas-gift {
  position: relative;
  width: 230px;
  height: 250px;
  transform: rotate(-3deg);
}

.gift-shadow {
  position: absolute;
  bottom: 2px;
  left: 30px;
  width: 170px;
  height: 24px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.38);
  filter: blur(9px);
}

.gift-box {
  position: absolute;
  bottom: 16px;
  left: 32px;
  width: 166px;
  height: 138px;
  border-radius: 16px;
  background: linear-gradient(135deg, #d94a3c, #9f1f1a);
  box-shadow: inset -16px -18px 34px rgba(0, 0, 0, 0.22);
}

.gift-lid {
  position: absolute;
  bottom: 144px;
  left: 20px;
  width: 190px;
  height: 34px;
  border-radius: 9px;
  background: linear-gradient(135deg, #ef6454, #b5261f);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.24);
}

.gift-ribbon-v {
  position: absolute;
  bottom: 16px;
  left: 103px;
  width: 24px;
  height: 166px;
  background: linear-gradient(180deg, #ffe8b2, #e3b262);
}

.gift-ribbon-h {
  position: absolute;
  bottom: 92px;
  left: 32px;
  width: 166px;
  height: 22px;
  background: linear-gradient(90deg, #f7d795, #fff0c8, #e9bd6c);
}

.gift-bow {
  position: absolute;
  bottom: 172px;
  width: 56px;
  height: 46px;
  border: 11px solid #f5d48a;
  background: transparent;
}

.gift-bow-left {
  left: 62px;
  border-radius: 62% 38% 52% 48%;
  transform: rotate(-20deg);
}

.gift-bow-right {
  right: 62px;
  border-radius: 38% 62% 48% 52%;
  transform: rotate(20deg);
}

.gift-tag {
  position: absolute;
  right: 4px;
  bottom: 34px;
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  border-radius: 16px;
  background: #f5d48a;
  color: #08251b;
  font-size: 21px;
  font-weight: 900;
  transform: rotate(7deg);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
}
</style>
