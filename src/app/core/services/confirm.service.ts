import { Injectable, signal } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export interface FormField {
  name: string;
  label: string;
  type: string;
  required?: boolean;
}

export interface ConfirmConfig {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  type: 'neutral' | 'destructive' | 'form' | 'typed';
  delayConfirmMs?: number;
  typedConfirmText?: string;
  formFields?: FormField[];
}

interface ConfirmState extends ConfirmConfig {
  isOpen: boolean;
  subject?: Subject<boolean>;
}

@Injectable({
  providedIn: 'root'
})
export class ConfirmService {
  state = signal<ConfirmState | null>(null);

  open(config: ConfirmConfig): Observable<boolean> {
    const subject = new Subject<boolean>();
    this.state.set({ ...config, isOpen: true, subject });
    return subject.asObservable();
  }

  close(result: boolean) {
    const current = this.state();
    if (current && current.subject) {
      current.subject.next(result);
      current.subject.complete();
    }
    this.state.set(null);
  }
}
