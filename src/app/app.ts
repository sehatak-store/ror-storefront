import { afterNextRender, ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { AnnouncementBarComponent } from '@layout/announcement-bar/announcement-bar.component';
import { BottomNavComponent } from '@layout/bottom-nav/bottom-nav.component';
import { FooterComponent } from '@layout/footer/footer.component';
import { HeaderComponent } from '@layout/header/header.component';
import { PrefetchService } from '@core/platform/prefetch.service';

/** Application shell: skip link, promo strip, floating header, main, footer. */
@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet,
    TranslocoPipe,
    AnnouncementBarComponent,
    HeaderComponent,
    FooterComponent,
    BottomNavComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  constructor() {
    const prefetch = inject(PrefetchService);
    // After the first screen is painted, warm the data and copy the next tap
    // will need. Browser only, so SSR and the prerender are untouched.
    afterNextRender(() => prefetch.start());
  }
}
