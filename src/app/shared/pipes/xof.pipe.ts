import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'xof',
  standalone: true,
  pure: true
})
export class XofPipe implements PipeTransform {
  transform(value: number | null | undefined, showCurrency = true): string {
    if (value == null) return '—';
    const formatted = new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
    return showCurrency ? `${formatted} XOF` : formatted;
  }
}
