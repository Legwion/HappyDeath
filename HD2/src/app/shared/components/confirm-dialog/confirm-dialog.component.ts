import { AfterViewChecked, Component, ElementRef, HostListener, ViewChild, inject } from '@angular/core';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';

/** In-app confirmation modal. Place <app-confirm-dialog> once, in the root component. */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.sass']
})
export class ConfirmDialogComponent implements AfterViewChecked {
  readonly dialog = inject(ConfirmDialogService);
  @ViewChild('cancelBtn') cancelBtn?: ElementRef<HTMLButtonElement>;
  private focusedFor: unknown = null;

  ngAfterViewChecked(): void {
    // Focus the safe (cancel) button each time a new dialog opens.
    const current = this.dialog.current();
    if (current && current !== this.focusedFor && this.cancelBtn) {
      this.focusedFor = current;
      setTimeout(() => this.cancelBtn?.nativeElement.focus());
    }
    if (!current) this.focusedFor = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.dialog.current()) this.dialog.close(false);
  }

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.dialog.close(false);
  }
}
