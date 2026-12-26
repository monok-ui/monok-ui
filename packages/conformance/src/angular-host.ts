import { ApplicationRef, ElementRef, Injector, runInInjectionContext, type Type } from '@angular/core';
import { provideMonokI18n } from '@monok-ui/angular';

/** Creates a component class the way Angular does, with its injected dependencies available. */
export function createAngular<T>(type: Type<T>): T {
  const injector = Injector.create({
    providers: [
      { provide: ElementRef, useValue: new ElementRef(document.createElement('div')) },
      { provide: ApplicationRef, useValue: { tick() {} } },
      provideMonokI18n('en-US'),
    ],
  });
  return runInInjectionContext(injector, () => new type());
}
