import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-custom-button',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <button
      [type]="type"
      [disabled]="disabled"
      [ngClass]="['custom-button', color]"
      (click)="handleClick($event)"
    >
      <span class="custom-button-text"><ng-content></ng-content></span>
    </button>
  `,
  styleUrls: ['./custom-button.component.sass']
})
export class CustomButtonComponent {
  /**
   * Emits click event for all button types. For type='submit',
   * native form submission is not blocked, so (ngSubmit) works as expected.
   * The parent can use (click) for custom actions, or (ngSubmit) for forms.
   */
  @Input() type: 'button' | 'submit' = 'button';
  @Input() color: 'accept' | 'edit' | 'update' | 'default' = 'default';
  @Input() disabled: boolean = false;
  @Output() buttonClick = new EventEmitter<Event>();

  handleClick(event: Event) {
    console.log('CustomButton: handleClick fired');
    this.buttonClick.emit(event);
  }
} 