import { Signal, computed, signal } from '@angular/core';

export class SelectionModel<T extends { id: number }> {
  private readonly selectedIdsSignal = signal<number[]>([]);

  readonly selectedIds = this.selectedIdsSignal.asReadonly();
  readonly isSelectionMode = computed(
    () => this.selectedIdsSignal().length > 0,
  );

  constructor(private itemsSignal: Signal<T[]>) {}

  readonly isAllSelected = computed(() => {
    const items = this.itemsSignal();
    if (items.length === 0) return false;
    return items.every((item) => this.selectedIdsSignal().includes(item.id));
  });

  toggle(id: number): void {
    this.selectedIdsSignal.update((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );
  }

  toggleAll(): void {
    if (this.isAllSelected()) {
      this.clear();
    } else {
      this.selectedIdsSignal.set(this.itemsSignal().map((item) => item.id));
    }
  }

  clear(): void {
    this.selectedIdsSignal.set([]);
  }
}
