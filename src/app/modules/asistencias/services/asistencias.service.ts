import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Location } from '@angular/common';
import { Injectable } from '@angular/core';
import { Observable, filter, finalize } from 'rxjs';
import { IPaginationFilters } from '../../generic/DTO/ipagination-filters';
import { IPagedData } from '../../generic/Responses/ipaged-data';
import { IServerResponse } from '../../generic/Responses/iserver-response';
import { GenericService } from '../../generic/services/generic/generic.service';
import { IAsistenciaR5Create } from '../DTO/iasistencia-r5-create';
import { IUpdateAsistencia } from '../DTO/iupdate-asistencia';
import { IAsistenciaViewModel } from '../viewModels/iasistencia-view-model';
import { IDateFilter } from '../DTO/idate-filter';
import { Router } from '@angular/router';
import { SpinnerService } from '../../generic/services/spinner/spinner.service';
import { IReassignUnit } from '../DTO/ireassign-unit';
import { IHistoricoViewModel } from '../viewModels/ihistorico-view-model';
import { IAsistenciaPaginationFilter } from '../DTO/iasistencia-pagination-filter';
import { IAsistenciaEdit } from '../DTO/iasistencia-edit';
import { IAsistenciaCalidadCreate } from '../DTO/iasistencia-calidad-create';
import { IAsistenciaCalidadViewModel } from '../DTO/iasistencia-calidad-view-model';
import { IAsistenciaCalidadEdit } from '../DTO/iasistencia-calidad-edit';
import { IAsistenciaPreHospitalariaMinorDetailsViewModel } from '../viewModels/iasistencia-pre-hospitalaria-minor-details-view-model';
import { IAsistenciaPaginationAdvanceFilter } from '../DTO/iasistencia-pagination-advance-filter';
import { IAsistenciaReportField } from '../DTO/iasistencia-report-field';

@Injectable({
	providedIn: 'root',
})
export class AsistenciasService extends GenericService {
	GetResource(): string {
		return 'asistencias';
	}

	constructor(
		protected override $http: HttpClient,
		protected override $router: Router,
		private _spinner: SpinnerService,
	) {
		super($http, $router);
	}

	showSpinner(): void {
		this._spinner.setLoading(true);
	}

	getAsistenciaPaginationParams(
		filters: IAsistenciaPaginationAdvanceFilter,
	): HttpParams {
		return new HttpParams()
			.set('page', filters.page)
			.set('size', filters.size)
			.set('searchTerm', filters.searchTerm)
			.set('status', filters.status)
			.set('estatusAsistencia', filters.estatusAsistencia)
			.set('initialDate', filters.initialDate?.toDateString() ?? '')
			.set('finalDate', filters.finalDate?.toDateString() ?? '')
			.set('tipoBusqueda', filters.tipoBusqueda);
	}

	getAllAsistencias(
		filters: IAsistenciaPaginationAdvanceFilter,
	): Observable<IPagedData<IAsistenciaViewModel>> {
		return this.$http.get<IPagedData<IAsistenciaViewModel>>(
			`${this.endPoint}/all`,
			{
				params: this.getAsistenciaPaginationParams(filters),
			},
		);
	}

	createAsistencia(model: IAsistenciaR5Create): void {
		console.log('Create asistencia: ', model);
		this.$http
			.post<IServerResponse>(`${this.endPoint}/createR5`, model)
			.subscribe((response: IServerResponse) => {
				alert(response.message);
				if (response.status) {
					this.$router.navigate(['asistencias/listado']);
				}
			});
	}

	updateAsistenciaCompletar(
		model: IUpdateAsistencia,
	): Observable<IServerResponse> {
		const estatus = model.estatusAsistencia == 2 ? 'comenzar' : 'completar';
		return this.$http.put<IServerResponse>(
			`${this.endPoint}/actualizar`,
			model,
		);
	}

	updateAsistenciaTipoCierre(
		id: number,
		tipoCierre: number,
	): Observable<IServerResponse> {
		return this.$http.put<IServerResponse>(
			`${this.endPoint}/${id}/actualizar-tipo-cierre`,
			tipoCierre,
		);
	}

	getReporteResumenAsistenciasPorFecha(filter: IDateFilter) {
		const params = new HttpParams()
			.set('initialDate', filter.initialDate.toDateString())
			.set('finalDate', filter.finalDate.toDateString());
		return this.$http.get(`${this.endPoint}/reporte/resumen_fecha`, {
			observe: 'response',
			responseType: 'blob',
			params: params,
		});
	}

	GetReporteExcelAsistenciasAgente(filter: IDateFilter) {
		const params = new HttpParams()
			.set('initialDate', filter.initialDate.toDateString())
			.set('finalDate', filter.finalDate.toDateString());
		return this.$http.get(`${this.endPoint}/reporte/excel-asistencias-agente`, {
			observe: 'response',
			responseType: 'blob',
			params: params,
		});
	}

	GetReporteResumenAsistenciasDiario() {
		return this.$http.get(`${this.endPoint}/reporte/resumen_diario`, {
			observe: 'response',
			responseType: 'blob',
		});
	}

	GetReporteDetalleAsistencias() {
		return this.$http.get(`${this.endPoint}/reporte/resumen_detalles`, {
			observe: 'response',
			responseType: 'blob',
		});
	}

	GetImagenes(id: number): Observable<string[]> {
		return this.$http.get<string[]>(`${this.endPoint}/${id}/imagenes`);
	}

	changeUnidadAsignada(model: IReassignUnit): Observable<boolean> {
		model.usuarioId = this.userId;
		return this.$http.post<boolean>(`${this.endPoint}/reasignar`, model);
	}

	GetHistorialAsistencia(id: number): Observable<IHistoricoViewModel[]> {
		return this.$http.get<IHistoricoViewModel[]>(
			`${this.endPoint}/historial`,
			{ params: new HttpParams().set('IdAsistencia', id) },
		);
	}

	GetReporteEstadistico(filterType: number, dateFilter: IDateFilter) {
		const params = new HttpParams()
			.set('filter', filterType)
			.set('initialDate', dateFilter.initialDate.toDateString())
			.set('finalDate', dateFilter.finalDate.toDateString());
		return this.$http.get(`${this.endPoint}/reporte/estadistico`, {
			observe: 'response',
			responseType: 'blob',
			params: params,
		});
	}

	CompletarInformacionAsistencia(model: IAsistenciaEdit) {
		return this.$http.put<boolean>(`${this.endPoint}/edit`, model);
	}

	GetAsistenciaEditViewModel(id: number): Observable<IAsistenciaEdit> {
		return this.$http.get<IAsistenciaEdit>(`${this.endPoint}/edit/${id}`);
	}

	GetAsistenciaFechaNewFormatsExcel(
		filterType: number,
		dateFilter: IDateFilter,
	) {
		const params = new HttpParams()
			.set('filterType', filterType)
			.set('initialDate', dateFilter.initialDate.toDateString())
			.set('finalDate', dateFilter.finalDate.toDateString());
		return this.$http.get(`${this.endPoint}/reporte/resumen-new-format`, {
			observe: 'response',
			responseType: 'blob',
			params: params,
		});
	}

	GetReporteEstadisticoAsistenciaNewFormat(filter: IDateFilter) {
		const params = new HttpParams()
			.set('initialDate', filter.initialDate.toDateString())
			.set('finalDate', filter.finalDate.toDateString());
		return this.$http.get(
			`${this.endPoint}/reporte/estadistico-new-format`,
			{
				observe: 'response',
				responseType: 'blob',
				params: params,
			},
		);
	}

	GetRegistroCalidadAsistencia(
		id: number,
	): Observable<IAsistenciaCalidadViewModel> {
		return this.$http.get<IAsistenciaCalidadViewModel>(
			`${this.endPoint}/${id}/registro-calidad`,
		);
	}

	CreateRegistroCalidadAsistencia(
		model: IAsistenciaCalidadCreate,
	): Observable<IServerResponse> {
		model.usuarioId = this.userId;
		return this.$http.post<IServerResponse>(
			`${this.endPoint}/create-registro-calidad`,
			model,
		);
	}

	EditRegistroCalidadAsistencia(
		id: number,
		model: IAsistenciaCalidadEdit,
	): Observable<IServerResponse> {
		return this.$http.put<IServerResponse>(
			`${this.endPoint}/${id}/registro-calidad`,
			model,
		);
	}

	MarcarAsistenciaReportadaWhatsApp(id: number): Observable<IServerResponse> {
		return this.$http.put<IServerResponse>(
			`${this.endPoint}/${id}/marcar-asistencia-reportada-whatsapp/`,
			id,
		);
	}

	MarcarAsistenciaReportada511(id: number): Observable<IServerResponse> {
		return this.$http.put<IServerResponse>(
			`${this.endPoint}/${id}/marcar-asistencia-reportada-511/`,
			id,
		);
	}

	GetReporteAsistenciaCalidadPorFecha(filter: IDateFilter) {
		const params = new HttpParams()
			.set('initialDate', filter.initialDate.toDateString())
			.set('finalDate', filter.finalDate.toDateString());
		return this.$http.get(`${this.endPoint}/reporte/asistencias-calidad`, {
			observe: 'response',
			responseType: 'blob',
			params: params,
		});
	}

	GetHistorialAsistenciaPorAlfa(
		alfaId: number,
	): Observable<IAsistenciaPreHospitalariaMinorDetailsViewModel[]> {
		const params = new HttpParams().set('Id', alfaId);
		return this.$http.get<
			IAsistenciaPreHospitalariaMinorDetailsViewModel[]
		>(
			`${this.endPoint.replace(
				'asistencias',
				'pre-hospitalaria',
			)}/historial`,
			{ params: params },
		);
	}

	RemoveAsistencia(id: number): Observable<IServerResponse> {
		return this.$http.put<IServerResponse>(`${this.endPoint}/remove`, id);
	}

	filtrarAsistenciasAvanzada(
		filters: IPaginationFilters,
		parameters: { [key: string]: any },
	): Observable<any[]> {
		let params = new HttpParams();

		Object.keys(parameters).forEach((key) => {
			if (parameters[key] !== '') {
				params = params.set(key, parameters[key]);
			}
		});

		return this.$http.post<any[]>(
			`${this.endPoint}/reporte/estadistico-avanzado`,
			filters,
			{
				params: params,
			},
		);
	}

	generarReporteAsistenciaPDF(id: number) {
		return this.$http.get(
			`${this.endPoint}/reporte/estadistico-avanzado/${id}`,
			{
				observe: 'response',
				responseType: 'blob',
				reportProgress: true,
			},
		);
	}

	ConfirmarTiempoLlegada(id: number) {
		return this.$http.put<IServerResponse>(
			`${this.endPoint}/confirmar-tiempo-llegada/${id}`,
			{},
		);
	}

	generarReporteHistoricoAsistenciasR5(
		filters: IAsistenciaPaginationAdvanceFilter,
	) {
		return this.$http.get(
			`${this.endPoint}/reporte/historico-asistencias-r5`,
			{
				observe: 'response',
				responseType: 'blob',
				reportProgress: true,
				params: this.getAsistenciaPaginationParams(filters),
			},
		);
	}

	getReporteAsistenciasSolicitadasR5(
		filter: IAsistenciaPaginationAdvanceFilter,
	) {
		return this.$http.get(`${this.endPoint}/reporte/excel-r5`, {
			observe: 'response',
			responseType: 'blob',
			params: this.getAsistenciaPaginationParams(filter),
		});
	}

	generatePdfReportFromInput(
		model: IAsistenciaReportField,
	): Observable<HttpResponse<Blob>> {
		return this.$http.post(
			`${this.endPoint}/reporte/estadistico-avanzado-from-input`,
			model,
			{
				observe: 'response',
				responseType: 'blob',
			},
		);
	}
}
