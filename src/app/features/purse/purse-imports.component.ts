import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PurseImportSummary } from '../../core/models/purse.model';
import { PurseService } from '../../core/services/purse.service';
import { formatImportJobStatus } from '../../core/utils/import-labels.util';

@Component({
  selector: 'app-purse-imports',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './purse-imports.component.html',
  styleUrl: './purse-imports.component.scss',
})
export class PurseImportsComponent implements OnInit {
  private readonly purseApi = inject(PurseService);

  readonly formatJobStatus = formatImportJobStatus;

  imports = signal<PurseImportSummary[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.purseApi.listImports(0, 30).subscribe({
      next: (res) => {
        this.imports.set(res.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
