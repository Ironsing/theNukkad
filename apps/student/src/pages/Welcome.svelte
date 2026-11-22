<script lang="ts">
    import { ArrowRight } from "@lucide/svelte";
    import { Awning, BrushMark, Button, ChaiPour, Stamp } from "@thenukkad/ui";
</script>

<div class="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden pb-8">
    <Awning />

    <span aria-hidden="true" class="deva pointer-events-none absolute top-24 -right-4 text-[120px] leading-none text-ink/10 select-none">चाय</span>

    <div class="relative px-5 pt-6">
        <p class="label text-ink-soft">Order ahead · skip the queue</p>
        <h1 class="relative mt-1 text-[84px] leading-[0.82] tracking-tight">
            <span class="block text-[28px] tracking-[0.3em] text-ink-soft">@the</span>
            <span class="relative inline-block -rotate-2 bg-red px-3 pt-1 pb-2 text-white shadow-[6px_6px_0_var(--ink)] wobble">Nukkad</span>
        </h1>
        <Stamp text="SNU Noida" sub="campus eats" tone="ink" tilt={9} class="absolute top-2 right-5 bg-cream/70" />
    </div>

    <div class="relative mt-2 px-4">
        <div class="halftone-red absolute bottom-0 left-2 h-24 w-32 opacity-50" aria-hidden="true"></div>
        <ChaiPour class="relative mx-auto w-full max-w-[22rem] drop-shadow-[5px_5px_0_var(--ink)]" />
    </div>

    <div class="relative mt-4 px-6 text-center">
        <p class="relative inline-block font-sign text-3xl leading-tight uppercase">
            <BrushMark tone="pink" class="absolute -inset-x-3 top-[30%] h-[65%] w-[calc(100%+1.5rem)]" />
            <span class="relative">Order now. Collect hot.</span>
        </p>
        <p class="mx-auto mt-3 max-w-[30ch] text-[17px] leading-snug font-semibold text-ink">
            Pick a stall, place your order, and get a 4-digit code the moment it is ready.
        </p>
    </div>

    <div class="relative mt-7 flex flex-col gap-4 px-5">
        <Button href="#/signup" size="lg" full icon={ArrowRight}>Create an account</Button>
        <Button href="#/login" variant="secondary" size="md" full>I already have one</Button>
    </div>

    <p class="hand mt-6 -rotate-1 text-center text-lg text-red">garam chai, zero wait!</p>
</div>
