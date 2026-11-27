<script lang="ts">
    import { untrack } from "svelte";
    import { Check, CircleAlert, Delete, SearchX, Undo2 } from "@lucide/svelte";
    import { findTicketByCode, orderTotal, preorderTotal, rupees, type Ticket } from "@thenukkad/core";
    import { Button, CodeTicket, Sheet, Tag, friendly, timeLabel, toasts, whenLabel } from "@thenukkad/ui";
    import { kitchen } from "../lib/kitchen.svelte";
    import Lines from "./Lines.svelte";

    let { open = $bindable(false) }: { open?: boolean } = $props();

    let digits = $state("");
    let found = $state<Ticket | null>(null);
    let missing = $state(false);
    let problem = $state("");
    let looking = $state(false);
    let lookups = 0;

    const view = $derived(
        found === null
            ? null
            : found.kind === "order"
              ? {
                    kind: found.kind,
                    id: found.order.id,
                    lines: found.order.lines,
                    notes: found.order.notes,
                    otp: found.order.otp ?? digits,
                    total: orderTotal(found.order),
                    due: null as string | null,
                }
              : {
                    kind: found.kind,
                    id: found.preorder.id,
                    lines: found.preorder.lines,
                    notes: found.preorder.notes,
                    otp: found.preorder.otp ?? digits,
                    total: preorderTotal(found.preorder),
                    due: found.preorder.deadline as string | null,
                },
    );
    const handedMs = $derived(view ? kitchen.handedAt(view) : null);

    function reset() {
        lookups++;
        digits = "";
        found = null;
        missing = false;
        problem = "";
        looking = false;
    }

    function press(d: string) {
        if (digits.length >= 4 || found || looking || (digits === "" && d === "0")) {
            return;
        }

        digits += d;
    }

    function back() {
        if (found === null) {
            digits = digits.slice(0, -1);
            missing = false;
            problem = "";
        }
    }

    async function look(code: string) {
        const mine = ++lookups;
        looking = true;
        missing = false;
        problem = "";

        try {
            const result = await findTicketByCode(code);

            if (mine !== lookups) {
                return;
            }

            found = result;
            missing = result === null;
        } catch (e) {
            if (mine === lookups) {
                problem = friendly(e);
            }
        } finally {
            if (mine === lookups) {
                looking = false;
            }
        }
    }

    $effect(() => {
        if (digits.length === 4) {
            untrack(() => void look(digits));
        }
    });

    $effect(() => {
        if (!open) {
            untrack(reset);
        }
    });

    function keydown(event: KeyboardEvent) {
        if (!open || event.ctrlKey || event.metaKey || event.altKey) {
            return;
        }

        if (/^\d$/.test(event.key)) {
            press(event.key);
        } else if (event.key === "Backspace") {
            back();
        } else if (event.key === "Enter" && view && handedMs === null) {
            done();
        }
    }

    function done() {
        if (!view) {
            return;
        }

        kitchen.handOver(view);
        toasts.show("Handed over.", "success");
        reset();
    }

    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
</script>

<svelte:window onkeydown={keydown} />

<Sheet bind:open title="Check code">
    <div class="flex flex-col gap-4 pt-1">
        <div class="flex items-center justify-center gap-2.5" role="status" aria-label="Typed code {digits.split('').join(' ') || 'empty'}">
            {#each [0, 1, 2, 3] as i (i)}
                <span
                    class="wobble flex h-20 w-16 items-center justify-center border-[3px] font-sign text-6xl {digits[i]
                        ? 'border-ink bg-white text-ink'
                        : 'border-dashed border-ink/50 bg-surface-2 text-ink/30'} {i === digits.length && !found ? 'border-red' : ''}"
                >
                    {digits[i] ?? ""}
                </span>
            {/each}
        </div>

        {#if looking}
            <p class="hand text-center text-xl text-muted">Looking it up…</p>
        {:else if problem}
            <p class="flex items-center justify-center gap-2 text-center font-semibold text-red"><CircleAlert size={18} /> {problem}</p>
        {/if}

        {#if missing}
            <div class="sign flex flex-col items-center gap-1 px-4 py-5 text-center">
                <SearchX size={36} strokeWidth={2.6} class="text-red" />
                <p class="font-sign text-3xl tracking-wide text-ink uppercase">No ticket with that code</p>
                <p class="hand text-lg text-muted">Check the digits with the student.</p>
                <div class="mt-3"><Button variant="secondary" onclick={reset}>Try again</Button></div>
            </div>
        {:else if view}
            <div class="flex flex-col gap-3">
                {#if handedMs !== null}
                    <div class="stripes flex items-center justify-center gap-2 border-[3px] border-ink py-1.5">
                        <span class="flex items-center gap-1.5 bg-white px-3 font-sign text-xl tracking-wider text-red uppercase">
                            <CircleAlert size={20} strokeWidth={3} /> Already handed over at {timeLabel(new Date(handedMs))}
                        </span>
                    </div>
                {/if}

                <CodeTicket size="sm" code={view.otp} from={kitchen.restaurant?.name ?? "Kitchen"} />

                <div class="sign bg-slip px-4 py-3">
                    <div class="mb-2 flex items-center justify-between gap-2">
                        <Tag tone={view.kind === "order" ? "ink" : "accent"}>{view.kind === "order" ? "Order" : "Scheduled"}</Tag>
                        {#if view.due}<span class="label text-ink">{whenLabel(view.due)}</span>{/if}
                    </div>
                    <Lines lines={view.lines} notes={view.notes} size="small" />
                    <p class="mt-3 text-right font-sign text-3xl text-ink">{rupees(view.total)}</p>
                </div>

                {#if handedMs !== null}
                    <Button
                        variant="secondary"
                        size="lg"
                        full
                        icon={Undo2}
                        onclick={() => {
                            kitchen.undoHandOver(view);
                            reset();
                        }}
                    >
                        Undo hand over
                    </Button>
                {:else}
                    <Button size="lg" full icon={Check} onclick={done}>Handed over</Button>
                {/if}
                <Button variant="ghost" onclick={reset}>Check another code</Button>
            </div>
        {:else}
            <div class="mx-auto grid w-full max-w-sm grid-cols-3 gap-3">
                {#each keys as k (k)}
                    <button type="button" class="key" onclick={() => press(k)}>{k}</button>
                {/each}
                <button type="button" class="key !bg-kraft-mid" aria-label="Clear" onclick={reset}>C</button>
                <button type="button" class="key" disabled={digits === ""} onclick={() => press("0")}>0</button>
                <button type="button" class="key !bg-kraft-mid" aria-label="Backspace" onclick={back}>
                    <Delete size={34} strokeWidth={2.8} />
                </button>
            </div>
            <p class="hand text-center text-lg text-muted">Type the 4 digits, or use the keyboard.</p>
        {/if}
    </div>
</Sheet>

<style>
    .key {
        display: flex;
        height: 4.5rem;
        align-items: center;
        justify-content: center;
        border: 3px solid var(--ink);
        border-radius: 14px 18px 12px 16px / 16px 12px 18px 14px;
        background: var(--slip);
        box-shadow: 4px 4px 0 var(--shade);
        color: var(--ink);
        font-family: var(--font-sign);
        font-size: 2.6rem;
        transition: transform 80ms ease, box-shadow 80ms ease;
    }

    .key:active:not(:disabled) {
        transform: translate(3px, 3px);
        box-shadow: 1px 1px 0 var(--shade);
    }

    .key:disabled {
        opacity: 0.35;
        box-shadow: none;
    }
</style>
