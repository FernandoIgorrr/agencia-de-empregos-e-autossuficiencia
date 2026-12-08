import { Service, inject } from '@angular/core';
import { EmpregadorRepository } from '../repository/empregador-repository';
import { Empregador } from '../models/empregador.model';


@Service()
export class EmpregadorService {
    private readonly empregadorRepository = inject(EmpregadorRepository);

    listar() {
        return this.empregadorRepository.listarEmpregadores();
    }

    cadastrar (empregador: Omit<Empregador, 'id'>) {
        return this.empregadorRepository.cadastrar(empregador);
    }

    atualizar(empregador: Empregador){
        return this.empregadorRepository.atualizar(empregador);
    }
}
