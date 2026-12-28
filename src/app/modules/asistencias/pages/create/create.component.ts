import { Component, OnInit } from '@angular/core';
import {
	FormBuilder,
	FormControl,
	FormGroup,
	Validators,
} from '@angular/forms';
import { CacheService } from 'src/app/modules/generic/services/cache/cache.service';
import { UnidadesService } from 'src/app/modules/unidades/services/unidades.service';
import { IAsistenciaR5Create } from '../../DTO/iasistencia-r5-create';
import { AsistenciasService } from '../../services/asistencias.service';
import { IUnidadAutoComplete } from 'src/app/modules/unidades/viewModels/iunidad-auto-complete';
import { distinctUntilChanged, Observable } from 'rxjs';

// Valor de la opcion "No aparece en la lista" en los selectores de marca y modelo.
const NO_LISTADO = -1;

@Component({
	selector: 'app-create',
	templateUrl: './create.component.html',
	styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
	constructor(
		private $fb: FormBuilder,
		private _asistencias: AsistenciasService,
		public _cache: CacheService,
		public _unidades: UnidadesService
	) {}

	hasPersonInformation: boolean = true;
	readonly noListado = NO_LISTADO;

	get isMarcaNoListada(): boolean {
		return this.vehiculoForm?.value.vehiculoMarcaId === NO_LISTADO;
	}

	// Una marca que no esta en el catalogo tampoco tiene modelos para elegir.
	get isModeloNoListado(): boolean {
		return (
			this.isMarcaNoListada ||
			this.vehiculoForm?.value.vehiculoModeloId === NO_LISTADO
		);
	}

	// setPersonInformationPermission(): void {
	// 	console.log('Permission: ', this.hasPersonInformation);
	// 	if (!this.hasPersonInformation) {
	// 		// ciudadano
	// 		this.ciudadanoForm!.clearValidators();
	// 		this.ciudadanoForm!.updateValueAndValidity();
	// 		// vehiculo
	// 		this.vehiculoForm!.clearValidators();
	// 		this.vehiculoForm!.updateValueAndValidity();
	// 	} else {
	// 		this.initFormulary();
	// 	}
	// }

	// customizedValidator = {
	// 	identification: [
	// 		Validators.required,
	// 		Validators.pattern(/^[0-9]{11,15}$/),
	// 	],
	// 	fullname: [
	// 		Validators.required,
	// 		Validators.pattern(/^[A-Za-z0-9ñÑ ]{1,30}$/),
	// 	],
	// 	phonenumber: [
	// 		Validators.required,
	// 		Validators.pattern(/^[0-9]{10,15}$/),
	// 	],
	// 	placa: [
	// 		Validators.required,
	// 		Validators.pattern(/^[A-Za-z][A-Za-z0-9]{0,11}$/),
	// 	],
	// };

	ciudadanoForm: FormGroup | undefined;
	vehiculoForm: FormGroup | undefined;
	ubicacionForm!: FormGroup;
	asistenciaForm: FormGroup | undefined;

	initFormulary(): void {
		this.ciudadanoForm = new FormGroup({
			identificacion: new FormControl(''),
			nombre: new FormControl(''),
			apellido: new FormControl(''),
			genero: new FormControl(),
			telefono: new FormControl(''),
			esExtranjero: new FormControl(false),
		});

		this.vehiculoForm = new FormGroup({
			vehiculoTipoId: new FormControl(0),
			vehiculoColorId: new FormControl(0),
			vehiculoModeloId: new FormControl(0),
			vehiculoMarcaId: new FormControl(0),
			marcaTxt: new FormControl(''),
			modeloTxt: new FormControl(''),
			placa: new FormControl(''),
		});
		this.watchVehiculoSelection(this.vehiculoForm);

		this.ubicacionForm = new FormGroup({
			provinciaId: new FormControl(0),
			municipioId: new FormControl(0),
			direccion: new FormControl(''),
		});

		this.asistenciaForm = new FormGroup({
			tipoAsistenciaId: new FormControl(0),
			comentarios: new FormControl(''),
		});

		this._cache.getData('VehiculoTipo');
		this._cache.getData('VehiculoColores');
		this._cache.getData('VehiculoMarca');
	}

	private watchVehiculoSelection(form: FormGroup): void {
		const { vehiculoTipoId, vehiculoMarcaId, vehiculoModeloId } =
			form.controls;

		// Los modelos dependen de la marca y del tipo: al cambiar cualquiera de los dos,
		// el modelo elegido antes deja de ser valido.
		[vehiculoTipoId, vehiculoMarcaId].forEach((control) =>
			control.valueChanges.pipe(distinctUntilChanged()).subscribe(() => {
				if (vehiculoModeloId.value > 0) {
					vehiculoModeloId.setValue(0);
				}
				if (vehiculoMarcaId.value > 0) {
					this._cache.getDataOnIdFilters(
						'VehiculoModelo',
						vehiculoTipoId.value,
						vehiculoMarcaId.value
					);
				}
			})
		);

		vehiculoMarcaId.valueChanges
			.pipe(distinctUntilChanged())
			.subscribe((id) =>
				this.toggleTextoLibre(form, 'marcaTxt', id === NO_LISTADO)
			);
		vehiculoModeloId.valueChanges
			.pipe(distinctUntilChanged())
			.subscribe((id) =>
				this.toggleTextoLibre(form, 'modeloTxt', id === NO_LISTADO)
			);
	}

	private toggleTextoLibre(
		form: FormGroup,
		field: 'marcaTxt' | 'modeloTxt',
		isRequired: boolean
	): void {
		const control = form.controls[field];

		// La marca debe tener al menos una letra; un modelo puede ser solo numeros (ej. 208).
		control.setValidators(
			isRequired
				? [
						Validators.required,
						Validators.pattern(
							field === 'marcaTxt'
								? /[A-Za-zÀ-ÿ]/
								: /[A-Za-zÀ-ÿ0-9]/
						),
				  ]
				: null
		);
		control.updateValueAndValidity();
	}

	unidadAsignadaId: FormControl = new FormControl('');

	ngOnInit(): void {
		this.initFormulary();
		this.unidadAsignadaId.valueChanges.subscribe((value: string) => {
			if (value.length > 2) {
				this._unidades.getUnidadesAutoComplete(value, false);
			}
		});
	}

	displayFn(item: IUnidadAutoComplete): string {
		return item && item.ficha && item.denominacion
			? `${item.ficha} | ${item.denominacion}`
			: '';
	}

	createAsistencia(): void {
		const {
			identificacion,
			nombre,
			apellido,
			genero,
			telefono,
			esExtranjero,
		} = this.ciudadanoForm!.value;

		const {
			vehiculoTipoId,
			vehiculoColorId,
			vehiculoModeloId,
			vehiculoMarcaId,
			marcaTxt,
			modeloTxt,
			placa,
		} = this.vehiculoForm!.value;

		const { provinciaId, municipioId, direccion } =
			this.ubicacionForm?.value;

		const { tipoAsistenciaId, comentarios } = this.asistenciaForm!.value;

		const unidadSelected: IUnidadAutoComplete = this.unidadAsignadaId.value;

		if (!tipoAsistenciaId) {
			alert('Debe seleccionar un tipo de asistencia');
			return;
		}

		if (this.vehiculoForm!.invalid) {
			alert('Debe escribir la marca o el modelo que no aparece en la lista');
			return;
		}

		let tipoAsistenciaArray: number[] = [];
		tipoAsistenciaArray.push(parseInt(tipoAsistenciaId));

		const newAsistencia: IAsistenciaR5Create = {
			// ciudadano
			identificacion: identificacion,
			nombre: nombre,
			apellido: apellido,
			genero: parseInt(genero),
			esExtranjero: esExtranjero,
			telefono: telefono,
			// vehiculo
			vehiculoColorId: vehiculoColorId,
			vehiculoTipoId: vehiculoTipoId,
			// Si no estan en la lista se envia 0 y el texto: el servidor los compara con
			// el catalogo y los crea si no existen.
			vehiculoMarcaId: vehiculoMarcaId > 0 ? vehiculoMarcaId : 0,
			vehiculoModeloId:
				!this.isMarcaNoListada && vehiculoModeloId > 0
					? vehiculoModeloId
					: 0,
			marcaTxt: this.isMarcaNoListada ? marcaTxt.trim() : '',
			modeloTxt: this.isModeloNoListado ? modeloTxt.trim() : '',
			placa: placa,
			// asistencia
			municipioId: municipioId,
			provinciaId: provinciaId,
			direccion: direccion,
			unidadId: unidadSelected.unidadId,
			tipoAsistencias: tipoAsistenciaArray,
			comentario: comentarios,
			usuarioId: this._asistencias.userId,
		};

		console.log(newAsistencia);

		this._asistencias.createAsistencia(newAsistencia);
	}
}
