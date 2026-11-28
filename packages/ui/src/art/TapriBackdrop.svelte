<script lang="ts">
    import Tapri from "./Tapri.svelte";
</script>

<!-- The stall picture as wallpaper: washed into the kraft so it reads as texture, not as content.
     z -5 sits above the app-wide Backdrop (-10) but under the page. -->
<div class="pointer-events-none fixed inset-0 -z-[5]" aria-hidden="true">
    <Tapri class="absolute inset-0 size-full" />
    <div class="absolute inset-0 bg-kraft/75"></div>
</div>
