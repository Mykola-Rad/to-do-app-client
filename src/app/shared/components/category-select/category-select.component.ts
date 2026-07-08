import {
  ChangeDetectionStrategy,
  Component,
  input,
  signal,
  computed,
  inject,
  ElementRef,
  HostListener,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideChevronDown, LucideTag } from '@lucide/angular';
import { CategoryDto } from '../../../core/api/models/category.models';

@Component({
  selector: 'app-category-select',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideChevronDown, LucideTag],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: CategorySelectComponent,
      multi: true,
    },
  ],
  templateUrl: './category-select.component.html',
})
export class CategorySelectComponent implements ControlValueAccessor {
  private readonly elementRef = inject(ElementRef);

  categories = input.required<CategoryDto[]>();
  buttonClass = input<string>(
    'flex w-full items-center justify-between rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-sm text-zinc-700 outline-none hover:bg-zinc-100/50 transition-colors',
  );

  protected readonly isDropdownOpen = signal(false);
  protected readonly dropdownPlacement = signal<'top' | 'bottom'>('bottom');

  private readonly valueSignal = signal<number | null>(null);

  protected readonly selectedCategory = computed(() => {
    const id = this.valueSignal();
    return this.categories().find((c) => c.id === id) || null;
  });

  protected readonly dropdownPlacementClass = computed(() => {
    return this.dropdownPlacement() === 'top'
      ? 'bottom-full mb-1'
      : 'top-full mt-1';
  });

  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  @HostListener('document:click', ['$event.target'])
  onClickOutside(target: EventTarget | null): void {
    const nativeElement = this.elementRef.nativeElement;

    if (nativeElement && target && !nativeElement.contains(target as Node)) {
      this.isDropdownOpen.set(false);
    }
  }

  toggleDropdown(): void {
    if (!this.isDropdownOpen()) {
      this.calculatePlacement();
    }
    this.isDropdownOpen.update((v) => !v);
  }

  private calculatePlacement(): void {
    const nativeElement = this.elementRef.nativeElement;
    if (!nativeElement) return;

    const rect = nativeElement.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const spaceBelow = windowHeight - rect.bottom;

    const itemsCount = this.categories().length;
    const expectedHeight =
      itemsCount === 0 ? 50 : Math.min(itemsCount * 36 + 10, 212);

    if (spaceBelow < expectedHeight && rect.top > spaceBelow) {
      this.dropdownPlacement.set('top');
    } else {
      this.dropdownPlacement.set('bottom');
    }
  }

  selectCategory(id: number): void {
    this.valueSignal.set(id);
    this.onChange(id);
    this.onTouched();
    this.isDropdownOpen.set(false);
  }

  writeValue(value: number | null): void {
    this.valueSignal.set(value);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
}
