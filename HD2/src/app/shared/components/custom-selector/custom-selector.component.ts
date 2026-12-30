import { Component, Input, Output, EventEmitter, forwardRef, HostListener, ElementRef } from '@angular/core';
import { FormsModule, NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-custom-selector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="custom-selector" [class.open]="dropdownOpen" tabindex="0">
      <span class="custom-selector-value" (click)="toggleDropdown($event)">{{ getSelectedLabel() }}</span>
      <span class="custom-selector-arrow" (click)="toggleDropdown($event)">&#9662;</span>
      <div class="custom-selector-dropdown" *ngIf="dropdownOpen">
        <div class="custom-selector-option"
             *ngFor="let option of options"
             [class.selected]="option.value === innerValue"
             (click)="selectOption(option.value, $event)">
          {{ option.label }}
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./custom-selector.component.sass'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomSelectorComponent),
      multi: true
    }
  ]
})
export class CustomSelectorComponent implements ControlValueAccessor {
  @Input() disabled = false;
  @Input() options: { value: any, label: string }[] = [];
  @Output() valueChange = new EventEmitter<any>();

  innerValue: any = '';
  dropdownOpen = false;
  private onChange: any = () => {};
  private onTouched: any = () => {};

  constructor(private _eref: ElementRef) {}

  writeValue(value: any): void {
    this.innerValue = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  toggleDropdown(event: Event) {
    event.stopPropagation();
    if (this.disabled) return;
    this.dropdownOpen = !this.dropdownOpen;
  }

  selectOption(value: any, event: Event) {
    event.stopPropagation();
    this.innerValue = value;
    this.onChange(value);
    this.valueChange.emit(value);
    this.dropdownOpen = false;
  }

  getSelectedLabel(): string {
    const selected = this.options.find(opt => opt.value == this.innerValue);
    return selected ? selected.label : 'Seleccionar';
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (!this._eref.nativeElement.contains(event.target)) {
      this.dropdownOpen = false;
    }
  }

  @HostListener('keydown', ['$event'])
  handleKeydown(event: KeyboardEvent) {
    if (!this.dropdownOpen && (event.key === 'Enter' || event.key === ' ')) {
      this.dropdownOpen = true;
      event.preventDefault();
    } else if (this.dropdownOpen && event.key === 'Escape') {
      this.dropdownOpen = false;
      event.preventDefault();
    }
  }
} 