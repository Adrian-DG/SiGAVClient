import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IPaginationFilters } from '../../generic/DTO/ipagination-filters';
import { IPagedData } from '../../generic/Responses/ipaged-data';
import { IServerResponse } from '../../generic/Responses/iserver-response';
import { GenericService } from '../../generic/services/generic/generic.service';
import { ITramo } from '../entities/itramo';
import { ITramoViewModel } from '../viewModels/itramo-view-model';
import { Router } from '@angular/router';

@Injectable({
	providedIn: 'root',
})
export class TramoService extends GenericService {
	GetResource(): string {
		return 'tramos';
	}

	constructor(
		protected override $http: HttpClient,
		protected override $router: Router
	) {
		super($http, $router);
	}

	getAllTramos(
		filters: IPaginationFilters
	): Observable<IPagedData<ITramoViewModel>> {
		return this.$http.get<IPagedData<ITramoViewModel>>(
			`${this.endPoint}/all`,
			{ params: this.getPaginationParams(filters) }
		);
	}

	createTramo(model: ITramo): Observable<IServerResponse> {
		return this.$http.post<IServerResponse>(this.endPoint, model);
	}

	getFilteredTramosByNombre(): Observable<ITramoViewModel[]> {
		return this.$http.get<ITramoViewModel[]>(`${this.endPoint}/search`);
	}
}
