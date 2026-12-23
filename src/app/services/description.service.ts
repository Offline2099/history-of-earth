import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, map, catchError, shareReplay } from 'rxjs';
import { DivisionType } from '../constants/timeline-structure/division-type.enum';
import { DIVISION_TYPE_NAME } from '../constants/timeline-structure/division-type-name';
import { DescriptionList } from '../types/description.types';

const DATA_URL_BASE = 'data';

type Descriptions = Record<DivisionType, Observable<DescriptionList | null> | null>;

@Service()
export class DescriptionService {

  private http = inject(HttpClient);

  private descriptions = this.constructDescriptionDataObject();

  getDescriptions(type: DivisionType): Observable<DescriptionList | null> {
    if (this.descriptions[type] === null) this.descriptions[type] = this.fetchDescriptions(type);
    return this.descriptions[type];
  }

  isEssentialDataFetched(): Observable<boolean> {
    return this.descriptions[DivisionType.eon]!.pipe(map(data => data !== null));
  }

  private constructDescriptionDataObject(): Descriptions {
    return Object.values(DivisionType)
      .filter(value => typeof value === 'number')
      .reduce((acc, type) => {
        acc[type] = type === DivisionType.eon ? this.fetchDescriptions(type) : null;
        return acc;
      }, {} as Descriptions);
  }

  private fetchDescriptions(type: DivisionType): Observable<DescriptionList | null> {
    const url = `${DATA_URL_BASE}/${DIVISION_TYPE_NAME[type].toLowerCase()}s.json`;
    return this.http.get<DescriptionList | null>(url).pipe(
      catchError(error => {
        console.error('Error fetching data: ', error);
        return of(null);
      }),
      // Share a single request between all subscribers. HttpClient observables are
      // cold, so without this every subscription re-downloads the same file.
      shareReplay({ bufferSize: 1, refCount: false })
    );
  }

}
