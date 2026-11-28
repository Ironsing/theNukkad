<script lang="ts">
    let { class: className = "h-6 w-full" }: { class?: string } = $props();
</script>

<div class="skeleton wobble border-2 border-ink/15 {className}" aria-hidden="true"></div>
