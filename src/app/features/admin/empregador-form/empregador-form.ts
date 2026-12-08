import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Empregador } from '../../../core/models/empregador.model'; // Ajuste o caminho se necessário



@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  selector: 'app-empregador-form',
  styleUrl: './empregador-form.scss',
  templateUrl: './empregador-form.html',
})
export class EmpregadorForm {
  private fb = inject(FormBuilder);

  // Controle de visibilidade do Modal
  @Input() isOpen = false;
  @Output() closeModal = new EventEmitter<void>();
  @Output() formSubmit = new EventEmitter<Omit<Empregador, 'id'>>();

  // Definição do Formulário Reativo
  empregadorForm: FormGroup = this.fb.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
  });

  fecharModal() {
    this.isOpen = false;
    this.empregadorForm.reset();
    this.closeModal.emit();
  }

  onSubmit() {
    if (this.empregadorForm.valid) {
      const formValues = this.empregadorForm.value;
      this.formSubmit.emit(formValues);
      this.fecharModal();
    }
  }
}
