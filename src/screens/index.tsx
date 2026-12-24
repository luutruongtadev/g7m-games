"use client";
import type { ComponentType } from "react";
import type { Man } from "@/data/mau";
import { Nha } from "./nha"; import { Vao } from "./vao"; import { Phong } from "./phong"; import { TienLen } from "./tien-len"; import { XiDach } from "./xi-dach";
import { LoTo } from "./lo-to"; import { BauCua } from "./bau-cua"; import { LiXi, GuiLiXi } from "./li-xi"; import { KetSo } from "./ket-so";

export const MAN_HINH: Record<Man, ComponentType> = {
  nha: Nha, vao: Vao, phong: Phong, "tien-len": TienLen, "xi-dach": XiDach, "lo-to": LoTo, "bau-cua": BauCua, "li-xi": LiXi, "gui-li-xi": GuiLiXi, "ket-so": KetSo,
};
