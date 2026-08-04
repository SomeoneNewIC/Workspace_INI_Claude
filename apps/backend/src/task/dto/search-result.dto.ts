import { TaskResponseDto } from './task-response.dto';

export class PaginationMetaDto {
  page!: number;
  limit!: number;
  total!: number;
  totalPages!: number;
  hasNextPage!: boolean;
  hasPrevPage!: boolean;
}

export class SearchResultDto {
  data!: TaskResponseDto[];
  meta!: PaginationMetaDto;
}
