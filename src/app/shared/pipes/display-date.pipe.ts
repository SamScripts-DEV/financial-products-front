import { Pipe, PipeTransform } from '@angular/core';
import { formatDisplayDate } from '../utils/date.utils';

@Pipe({ name: 'displayDate' })
export class DisplayDatePipe implements PipeTransform {
  transform(isoDate: string): string {
    return formatDisplayDate(isoDate);
  }
}
