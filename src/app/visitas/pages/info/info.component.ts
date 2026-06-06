import { Chart } from 'chart.js/auto';
import { Component, OnInit } from '@angular/core';
import { VisitasService } from '../../services/visitas.service';
import { RegistroVisita, Visitas } from '../../interfaces/visitas.interface';
import { format } from 'date-fns';

@Component({
  selector: 'app-info',
  templateUrl: './info.component.html',
  styles: [
    `
      .center {
        display: flex !important;
        justify-content: center !important;
        align-items: center !important;
        height: 70vh;
        /* 100% del alto de la ventana */
      }
    `,
  ],
})
export class InfoComponent implements OnInit {
  visitasD!: RegistroVisita[];
  visit!: RegistroVisita[];
  curso!: RegistroVisita[];
  visitasB!: Visitas[];
  end!: RegistroVisita[];
  constructor(private visitasService: VisitasService) {}

  ngOnInit(): void {
    this.visitasService.getVisitantes().subscribe(async (registroV) => {
      this.visitasD = registroV;
      this.visit = this.visitasD.filter(
        (vis) =>
          this.separarFecha(vis.ingreso) == format(new Date(), 'dd-MM-yyyy')
      );

      this.curso = this.visit.filter((vis) => vis.salida == null);

      this.end = this.visit.filter((vis) => vis.salida != null);

      const ctx = document.getElementById('myChart');
      const myChart = new Chart('ctx', {
        type: 'pie',
        data: {
          labels: ['Visitas en transcurso', 'Visitas finalizadas'],
          datasets: [
            {
              label: 'N° de visitas',
              data: [this.visitasDia()[1], this.visitasDia()[2]],
              backgroundColor: ['#252359', '#737373'],
              hoverOffset: 4,
              // borderWidth: 1
            },
          ],
        },
        options: {
          // scales: {
          //     y: {
          //         beginAtZero: true
          //     }
          // }
        },
      });
    });
  }
  separarFecha(dato: string): string {
    // Dividir la cadena en espacio para obtener la parte de la fecha
    const partes = dato.split(' ');
    // La primera parte es la fecha en formato 'dd/MM/yyyy'
    const fecha = partes[0];
    return fecha;
  }

  visitasDia(): number[] {
    if (!this.visitasD || !Array.isArray(this.visitasD)) {
      return []; // Otra acción adecuada en caso de que visitasD no esté definido o no sea un array válido.
    }

    const visit = this.visitasD.filter(
      (vis) =>
        this.separarFecha(vis.ingreso) == format(new Date(), 'dd-MM-yyyy')
    );
    const curso = this.visit.filter((vis) => vis.salida == null);
    const end = this.visit.filter((vis) => vis.salida != null);

    return [visit.length, curso.length, end.length].map(Number);
  }
}
