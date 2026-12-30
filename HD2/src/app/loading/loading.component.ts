import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loading.component.html',
  styleUrls: ['./loading.component.sass']
})
export class LoadingComponent implements OnInit {
  public visible = true;
  public logoMove = false;

  ngOnInit() {
    setTimeout(() => {
      this.logoMove = true;
      setTimeout(() => {
        this.visible = false;
      }, 2000); // 2s for the move/size animation
    }, 1000); // Start move/size animation at 1s
  }
} 