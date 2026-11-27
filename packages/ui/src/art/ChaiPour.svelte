<script lang="ts">
    import { uid } from "./uid";

    let { class: className = "" }: { class?: string } = $props();

    const rough = uid("rough");
    const towel = uid("towel");
    const dry = uid("dry");
</script>

<svg viewBox="0 0 320 280" class={className} role="img" aria-label="A chaiwala pouring tea through a strainer into a glass">
    <defs>
        <filter id={rough} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="4" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" />
        </filter>
        <filter id={dry} x="-10%" y="-30%" width="120%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.015 0.35" numOctaves="3" seed="9" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="16" />
        </filter>
        <pattern id={towel} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
            <rect width="10" height="10" fill="var(--pink)" />
            <path d="M0 2h10M2 0v10" stroke="var(--red)" stroke-width="1.6" />
        </pattern>
    </defs>

    <!-- dry-brush backing band -->
    <g filter="url(#{dry})">
        <path d="M18 168 C80 150 210 160 306 150 L312 214 C220 222 90 226 10 218 Z" fill="var(--kraft-deep)" opacity="0.55" />
        <path d="M40 120 L130 116 L128 150 L44 156 Z" fill="var(--kraft-mid)" opacity="0.6" />
    </g>

    <!-- brand seal, like the टपरी mark in the sketch -->
    <g transform="translate(272 42) rotate(-8)">
        <circle r="31" fill="var(--red)" />
        <circle r="25" fill="none" stroke="var(--white)" stroke-width="1.5" stroke-dasharray="3 3" />
        <text y="7" text-anchor="middle" fill="var(--white)" font-family="var(--font-deva)" font-size="19">नुक्कड़</text>
    </g>

    <g filter="url(#{rough})" stroke="var(--navy)" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <!-- towel slung over the counter -->
        <path d="M22 176 C40 170 74 172 92 178 L98 250 C78 258 44 256 18 250 Z" fill="url(#{towel})" stroke-width="4" />

        <!-- kettle, tipped to pour -->
        <g transform="rotate(20 124 96)">
            <path d="M80 68 C70 118 88 142 104 146 L150 146 C168 140 178 112 168 68 Z" fill="var(--cream)" stroke-width="5" />
            <path d="M84 84 L164 84 M86 100 L162 102 M90 118 L160 120" stroke-width="2" opacity="0.55" />
            <ellipse cx="124" cy="66" rx="46" ry="9" fill="var(--cream-2)" stroke-width="4.5" />
            <path d="M118 57 q6 -10 12 0" stroke-width="4" />
            <path d="M86 62 C88 18 162 16 164 62" stroke-width="5" />
            <path d="M166 104 C192 102 204 112 214 128" stroke-width="6" />
        </g>

        <!-- the pour -->
        <path d="M197 156 C201 178 205 196 214 214" stroke="var(--kraft-deep)" stroke-width="3.6" />
        <path d="M197 156 C201 178 205 196 214 214" stroke-width="1.2" />

        <!-- strainer with its long handle -->
        <path d="M196 214 a20 14 0 0 0 40 0 Z" fill="var(--kraft-deep)" stroke-width="4" />
        <path d="M196 214 L120 192" stroke-width="4.5" />
        <path d="M204 218 l24 0 M206 223 l20 0" stroke-width="1.4" opacity="0.6" />

        <!-- cutting-chai glass under the strainer -->
        <path d="M198 232 L254 232 L246 274 L206 274 Z" fill="var(--white)" stroke-width="4" />
        <path d="M201 244 L251 244 L246 274 L206 274 Z" fill="#b5793f" stroke="none" />
        <path d="M212 236 l3 36 M226 236 v36 M240 236 l-3 36" stroke-width="1.6" opacity="0.6" />

        <!-- two waiting glasses -->
        <g transform="translate(112 222)">
            <path d="M0 0 L32 0 L27 40 L5 40 Z" fill="var(--white)" stroke-width="3.5" />
            <path d="M8 3 l2 34 M16 3 v34 M24 3 l-2 34" stroke-width="1.4" opacity="0.6" />
        </g>
        <g transform="translate(150 228) rotate(6)">
            <path d="M0 0 L28 0 L24 34 L4 34 Z" fill="var(--white)" stroke-width="3.5" />
            <path d="M7 3 l2 28 M14 3 v28 M21 3 l-2 28" stroke-width="1.4" opacity="0.6" />
        </g>

        <!-- counter edge -->
        <path d="M6 276 C110 270 220 278 314 272" stroke-width="5" />
    </g>

    <!-- steam: the white highlight -->
    <g stroke="var(--white)" stroke-width="4" stroke-linecap="round" fill="none">
        <path class="animate-steam" d="M222 226 c-10 -12 10 -20 0 -34 c-8 -12 8 -18 2 -30" />
        <path class="animate-steam" style="animation-delay: 900ms" d="M236 226 c8 -10 -8 -18 2 -30 c8 -10 -4 -16 2 -26" />
    </g>

    <!-- ink specks -->
    <g fill="var(--ink)">
        <circle cx="40" cy="40" r="2.4" />
        <circle cx="70" cy="22" r="1.6" />
        <circle cx="250" cy="110" r="2" />
        <circle cx="298" cy="128" r="1.4" />
        <circle cx="30" cy="132" r="1.8" />
        <circle cx="186" cy="30" r="1.5" />
    </g>
</svg>
