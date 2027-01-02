"use client";

import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import type { Person, ReceiptItem, Charge } from "@/types/meal";
import { itemLabel, quantityOf, sharedEvenlyBy, tapEveryone, tapPerson, unitsOf } from "@/utils/meal/itemUnits";
import { calculateSplit, splitItemCents } from "@/utils/meal/splitCalculations";

interface DragDropSplitterProps {
  items: ReceiptItem[];
  participants: Person[];
  charges: Charge[];
  onItemsChange: (items: ReceiptItem[]) => void;
}

function hasValidExactSplits(item: ReceiptItem): boolean {
  return splitItemCents(item, item.assignedTo).isCustom;
}

function itemShares(item: ReceiptItem): Map<string, number> {
  const { cents } = splitItemCents(item, item.assignedTo);
  return new Map(item.assignedTo.map((id, index) => [id, cents[index] / 100]));
}

function useLongPress(onLongPress: () => void, ms = 500) {
  const timer = useRef<number | null>(null);
  const firedLong = useRef(false);
  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);
  const start = () => {
    firedLong.current = false;
    timer.current = window.setTimeout(() => {
      firedLong.current = true;
      onLongPress();
    }, ms);
  };
  const cancel = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  return {
    handlers: {
      onPointerDown: start,
      onPointerUp: cancel,
      onPointerLeave: cancel,
      onPointerCancel: cancel,
    },
    firedLongRef: firedLong,
  };
}

const CHIP_CLASSES =
  "flex min-h-9 items-center px-3 rounded-full text-sm font-medium transition-all border select-none";

function EveryoneChip({ isOn, onTap }: { isOn: boolean; onTap: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={isOn}
      onClick={onTap}
      className={`${CHIP_CLASSES} ${
        isOn ? "bg-stone-800 text-white border-transparent" : "text-stone-500 border-stone-300 bg-transparent"
      }`}
    >
      All
    </button>
  );
}

function PersonChip({
  person,
  isAssigned,
  units,
  share,
  onToggle,
  onOpenExact,
  canOpenExact,
}: {
  person: Person;
  isAssigned: boolean;
  units: number | null;
  share: number | undefined;
  onToggle: () => void;
  onOpenExact: () => void;
  canOpenExact: boolean;
}) {
  const { handlers, firedLongRef } = useLongPress(() => {
    if (canOpenExact) onOpenExact();
    else onToggle();
  });
  return (
    <button
      type="button"
      {...handlers}
      onClick={() => {
        if (firedLongRef.current) {
          firedLongRef.current = false;
          return;
        }
        onToggle();
      }}
      aria-pressed={isAssigned}
      className={`${CHIP_CLASSES} ${
        isAssigned
          ? "text-white border-transparent"
          : "text-stone-500 border-stone-300 bg-transparent"
      }`}
      style={isAssigned ? { backgroundColor: person.color } : undefined}
    >
      {person.name}
      {units !== null && <span className="ml-1 tabular-nums">×{units}</span>}
      {isAssigned && share !== undefined && (
        <span className="ml-1 opacity-90">${share.toFixed(2)}</span>
      )}
    </button>
  );
}

function ExactSplitEditor({
  item,
  assignedParticipants,
  onSetExactSplits,
  onClose,
}: {
  item: ReceiptItem;
  assignedParticipants: Person[];
  onSetExactSplits: (splits: Record<string, number> | undefined) => void;
  onClose: () => void;
}) {
  const shares = itemShares(item);
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const person of assignedParticipants) {
      initial[person.id] = (shares.get(person.id) ?? 0).toFixed(2);
    }
    return initial;
  });

  const parsedCents = assignedParticipants.map((person) => {
    const value = parseFloat(drafts[person.id]);
    return Number.isFinite(value) && value >= 0 ? Math.round(value * 100) : null;
  });
  const allValid = parsedCents.every((c) => c !== null);
  const sumCents = parsedCents.reduce<number>((sum, c) => sum + (c ?? 0), 0);
  const priceCents = Math.round(item.price * 100);
  const remainingCents = priceCents - sumCents;
  const canApply = allValid && remainingCents === 0;

  const apply = () => {
    const splits: Record<string, number> = {};
    assignedParticipants.forEach((person, index) => {
      const cents = parsedCents[index];
      if (cents !== null) splits[person.id] = cents / 100;
    });
    onSetExactSplits(splits);
    onClose();
  };

  return (
    <div className="mt-3 p-3 bg-stone-100 rounded-lg space-y-2">
      {assignedParticipants.map((person) => (
        <div key={person.id} className="flex items-center gap-2">
          <span
            className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs shrink-0"
            style={{ backgroundColor: person.color }}
          >
            {person.name.charAt(0).toUpperCase()}
          </span>
          <span className="text-sm text-stone-700 flex-1">
            {person.name}
          </span>
          <span className="text-stone-500">$</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={drafts[person.id] ?? ""}
            onChange={(event) =>
              setDrafts({ ...drafts, [person.id]: event.target.value })
            }
            className="w-24 px-2 py-1 border border-stone-300 rounded bg-white text-base text-stone-900"
          />
        </div>
      ))}
      <div
        className={`text-sm text-right ${
          remainingCents === 0
            ? "text-green-600"
            : "text-amber-600"
        }`}
      >
        {remainingCents === 0
          ? "Adds up ✓"
          : `Remaining: $${(remainingCents / 100).toFixed(2)}`}
      </div>
      <div className="flex justify-end gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            onSetExactSplits(undefined);
            onClose();
          }}
        >
          Reset to equal
        </Button>
        <Button size="sm" onClick={apply} disabled={!canApply}>
          Apply
        </Button>
      </div>
    </div>
  );
}

function StripAvatar({
  person,
  total,
  isSpotlit,
  onSpotlight,
}: {
  person: Person;
  total: number;
  isSpotlit: boolean;
  onSpotlight: () => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: person.id,
  });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      data-person-id={person.id}
      style={{ touchAction: "none" }}
      className={`flex flex-col items-center cursor-grab active:cursor-grabbing select-none ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <button type="button" onClick={onSpotlight} aria-label={`Spotlight ${person.name}`}>
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold ring-2 ring-stone-900 shadow"
          style={
            isSpotlit
              ? {
                  backgroundColor: person.color,
                  boxShadow: `0 0 0 2px #171412, 0 0 0 4px ${person.color}`,
                }
              : { backgroundColor: person.color }
          }
        >
          {person.name.charAt(0).toUpperCase()}
        </div>
      </button>
      <span className="text-[10px] text-stone-300 mt-0.5">
        ${total.toFixed(2)}
      </span>
    </div>
  );
}

function ItemCard({
  item,
  participants,
  assignedParticipants,
  onToggle,
  onTapEveryone,
  onSetExactSplits,
  dimmed,
}: {
  item: ReceiptItem;
  participants: Person[];
  assignedParticipants: Person[];
  onToggle: (personId: string) => void;
  onTapEveryone: () => void;
  onSetExactSplits: (splits: Record<string, number> | undefined) => void;
  dimmed: boolean;
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: item.id,
  });
  const [isEditingAmounts, setIsEditingAmounts] = useState(false);
  const shares = itemShares(item);

  const state: "unassigned" | "custom" | "assigned" =
    assignedParticipants.length === 0
      ? "unassigned"
      : hasValidExactSplits(item)
      ? "custom"
      : "assigned";
  const edgeColor =
    state === "custom" ? "#8b5cf6" : assignedParticipants[0]?.color ?? "#3b82f6";

  return (
    <div
      ref={setNodeRef}
      className={`rounded-lg px-3 py-2.5 transition-all ${dimmed ? "opacity-35 saturate-50" : ""} ${
        state === "unassigned"
          ? `border-[1.5px] border-dashed ${
              isOver ? "border-blue-400 bg-blue-50" : "border-amber-500 bg-amber-50"
            }`
          : `bg-[#fdfbf7] border border-stone-200 shadow ${
              isOver ? "ring-2 ring-blue-400" : ""
            }`
      }`}
      style={
        state === "unassigned" ? undefined : { borderLeft: `4px solid ${edgeColor}` }
      }
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="font-bold text-sm text-stone-800">
          {itemLabel(item)}
        </span>
        <span className="text-sm text-stone-500">${item.price.toFixed(2)}</span>
        {state === "custom" && (
          <span className="text-[10px] font-bold text-violet-700 border-[1.5px] border-violet-600 rounded px-1 -rotate-3">
            CUSTOM
          </span>
        )}
        {state === "unassigned" && (
          <span className="text-xs text-amber-700">needs people</span>
        )}
        <div className="flex w-full flex-wrap gap-1.5">
          {participants.length >= 2 && (
            <EveryoneChip
              isOn={sharedEvenlyBy(item, participants.map((person) => person.id))}
              onTap={onTapEveryone}
            />
          )}
          {participants.map((person) => {
            const isAssigned = item.assignedTo.includes(person.id);
            const share = shares.get(person.id);
            return (
              <PersonChip
                key={person.id}
                person={person}
                isAssigned={isAssigned}
                units={isAssigned && quantityOf(item) > 1 && state !== "custom" ? unitsOf(item, person.id) : null}
                share={share}
                onToggle={() => onToggle(person.id)}
                onOpenExact={() => setIsEditingAmounts(true)}
                canOpenExact={isAssigned && assignedParticipants.length >= 2}
              />
            );
          })}
        </div>
      </div>

      {/* Customize amounts expander */}
      {assignedParticipants.length >= 2 && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setIsEditingAmounts((open) => !open)}
            className="text-xs text-stone-500 underline underline-offset-2"
          >
            Custom amounts
          </button>
          {isEditingAmounts && (
            <ExactSplitEditor
              item={item}
              assignedParticipants={assignedParticipants}
              onSetExactSplits={onSetExactSplits}
              onClose={() => setIsEditingAmounts(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}

export function DragDropSplitter({
  items,
  participants,
  charges,
  onItemsChange,
}: DragDropSplitterProps) {
  const [draggedPerson, setDraggedPerson] = useState<Person | null>(null);
  const [spotlightId, setSpotlightId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  const toggleAssignment = (itemId: string, personId: string) => {
    onItemsChange(items.map((item) => (item.id === itemId ? tapPerson(item, personId) : item)));
  };

  const handleDragStart = (event: DragStartEvent) => {
    const person = participants.find((p) => p.id === event.active.id);
    setDraggedPerson(person ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedPerson(null);
    if (over && typeof active.id === "string" && typeof over.id === "string") {
      toggleAssignment(over.id, active.id);
    }
  };

  const splitEqually = () => {
    const next = items.map((item) => ({
      ...item,
      assignedTo: participants.map((p) => p.id),
      exactSplits: undefined,
      units: undefined,
    }));
    onItemsChange(next);
  };

  const clearAllAssignments = () => {
    onItemsChange(
      items.map((item) => ({
        ...item,
        assignedTo: [],
        exactSplits: undefined,
        units: undefined,
      }))
    );
  };

  const split = calculateSplit(items, charges, participants);
  const totalByPerson = new Map(
    split.perPerson.map((p) => [p.personId, p.total])
  );

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="space-y-3">
        {/* Sticky people strip */}
        <div className="sticky top-2 z-10 bg-stone-900/90 backdrop-blur border border-stone-700 rounded-xl px-3 py-2 flex items-center gap-2 shadow-lg">
          <div className="flex gap-2 overflow-x-auto">
            {participants.map((person) => (
              <StripAvatar
                key={person.id}
                person={person}
                total={totalByPerson.get(person.id) ?? 0}
                isSpotlit={spotlightId === person.id}
                onSpotlight={() => setSpotlightId((cur) => (cur === person.id ? null : person.id))}
              />
            ))}
          </div>
          {spotlightId !== null && (
            <button
              type="button"
              onClick={() => setSpotlightId(null)}
              className="text-xs text-amber-400 hover:text-amber-300 whitespace-nowrap"
            >
              clear focus ✕
            </button>
          )}
          <div className="ml-auto flex gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="border-stone-700 bg-transparent text-stone-300 hover:bg-white/10 hover:text-white h-9 px-3 text-sm"
              onClick={splitEqually}
            >
              Split all evenly
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-stone-700 bg-transparent text-stone-400 hover:bg-white/10 hover:text-white h-9 px-3 text-sm"
              onClick={clearAllAssignments}
            >
              Clear
            </Button>
          </div>

        </div>

        {/* Item cards */}
        <div className="space-y-2">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              participants={participants}
              assignedParticipants={participants.filter((p) =>
                item.assignedTo.includes(p.id)
              )}
              onToggle={(personId) => toggleAssignment(item.id, personId)}
              onTapEveryone={() =>
                onItemsChange(
                  items.map((i) =>
                    i.id === item.id ? tapEveryone(i, participants.map((person) => person.id)) : i
                  )
                )
              }
              onSetExactSplits={(splits) =>
                onItemsChange(
                  items.map((i) =>
                    i.id === item.id
                      ? { ...i, exactSplits: splits, units: splits ? undefined : i.units }
                      : i
                  )
                )
              }
              dimmed={spotlightId !== null && !item.assignedTo.includes(spotlightId)}
            />
          ))}
        </div>
      </div>

      <DragOverlay>
        {draggedPerson && (
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-medium shadow-lg opacity-80"
            style={{ backgroundColor: draggedPerson.color }}
          >
            {draggedPerson.name.charAt(0).toUpperCase()}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
