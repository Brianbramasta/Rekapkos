import type { RekapKosDTO } from '../dtos/RekapKosDTO';
import type { RekapKosState } from '../../domain/entities/RekapKos';

export class RekapKosMapper {
  static toEntity(dto: RekapKosDTO): RekapKosState {
    return {
      kos: { ...dto.kos },
      rooms: dto.rooms.map((room) => ({
        ...room,
        penghuni: room.penghuni ? { ...room.penghuni } : null,
        bukti: room.bukti ? { ...room.bukti } : null,
      })),
      tagihan: dto.tagihan?.map((item) => ({ ...item })) ?? [],
    };
  }
}
