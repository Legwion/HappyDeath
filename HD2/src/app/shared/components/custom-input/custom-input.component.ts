import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { FormsModule, NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

@Component({
  selector: 'app-custom-input',
  standalone: true,
  imports: [FormsModule],
  template: `
    <input
      [type]="type"
      [placeholder]="placeholder"
      [ngModel]="innerValue"
      (ngModelChange)="onInputChange($event)"
      [disabled]="disabled"
      class="custom-input"
    />
  `,
  styleUrls: ['./custom-input.component.sass'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomInputComponent),
      multi: true
    }
  ]
})
export class CustomInputComponent implements ControlValueAccessor {
  @Input() type = 'text';
  @Input() placeholder = '';
  @Input() disabled = false;
  @Output() valueChange = new EventEmitter<any>();

  innerValue: any = '';
  private onChange: any = () => {};
  private onTouched: any = () => {};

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

  onInputChange(event: any) {
    let value = event;
    if (this.type === 'number') {
      value = event === '' || event === null ? null : Number(event);
    }
    this.innerValue = value;
    this.onChange(value);
    this.valueChange.emit(value);
  }
} 