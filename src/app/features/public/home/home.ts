import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NossaCultura } from '../nossa-cultura/nossa-cultura';




@Component({
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
  imports: [NossaCultura],
})
export class Home {


}
