import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { CacheService } from 'src/app/modules/generic/services/cache/cache.service';
import { IServerResponse } from 'src/app/modules/generic/Responses/iserver-response';
import { TramoService } from '../../services/tramo.service';

@Component({
	selector: 'app-create',
	templateUrl: './create.component.html',
	styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
	constructor(
		private $fb: FormBuilder,
		private _tramo: TramoService,
		public _cache: CacheService
	) {}

	guardando = false;

	tramoForm: FormGroup = this.$fb.group({
		nombre: ['', [Validators.required]],
		regionAsistenciaId: [null, [Validators.required]],
	});

	ngOnInit(): void {
		this.getRegion();
	}

	createTramo(): void {
		if (this.tramoForm.invalid || this.guardando) return;

		this.guardando = true;
		this._tramo.createTramo(this.tramoForm.value).subscribe({
			next: (response: IServerResponse) => {
				this.guardando = false;
				alert(response.message);
				this.tramoForm.reset({ nombre: '', regionAsistenciaId: null });
			},
			error: (err: HttpErrorResponse) => {
				this.guardando = false;
				alert(err.error?.message ?? 'Error: Algo salio mal al intentar crear el tramo');
			},
		});
	}

	getRegion(): void {
		this._cache.getData('regiones');
	}
}
