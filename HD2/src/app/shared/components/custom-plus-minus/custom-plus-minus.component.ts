import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-custom-plus-minus',
  template: `
    <div class="plus-minus-container">
      <button type="button" class="plus-minus-btn" (click)="decrement.emit()" [disabled]="disabled">-</button>
      <span class="plus-minus-value">{{ value }}</span>
      <button type="button" class="plus-minus-btn" (click)="increment.emit()" [disabled]="disabled">+</button>
    </div>
  `,
  styleUrls: ['./custom-plus-minus.component.sass']
})
export class CustomPlusMinusComponent {
  @Input() value = 0;
  @Input() disabled = false;
  @Output() increment = new EventEmitter<void>();
  @Output() decrement = new EventEmitter<void>();
} 