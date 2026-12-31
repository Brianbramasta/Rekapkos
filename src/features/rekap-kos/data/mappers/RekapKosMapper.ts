import type { RekapKosDTO } from '../dtos/RekapKosDTO';
import type { RekapKosState } from '../../domain/entities/RekapKos';

export class RekapKosMapper {
  static toEntity(dto: RekapKosDTO): RekapKosState {
    return {
      kos: {
        ...dto.kos,
        tanggal_jatuh_tempo_default: dto.kos.tanggal_jatuh_tempo_default ?? 5,
      },
      rooms: dto.rooms.map((room) => ({
        ...room,
        penghuni: room.penghuni ? { ...room.penghuni } : null,
        bukti: room.bukti ? { ...room.bukti } : null,
      })),
      tagihan: dto.tagihan?.map((item) => ({ ...item })) ?? [],
      kos_options: dto.kos_options?.map((kos) => ({
        ...kos,
        tanggal_jatuh_tempo_default: kos.tanggal_jatuh_tempo_default ?? 5,
      })),
    };
  }
}
