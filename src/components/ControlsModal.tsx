import { Gamepad2, Keyboard, X } from 'lucide-react';
import { getButtonLabels } from '../game/gamepad';
import type { GamepadStatus } from '../game/types';

interface ControlsModalProps {
  gamepad: GamepadStatus;
  onClose: () => void;
}

export function ControlsModal({ gamepad, onClose }: ControlsModalProps) {
  const labels = getButtonLabels(gamepad.family === 'none' ? 'xbox' : gamepad.family);

  const rows = [
    { action: 'Se déplacer', pad: 'Stick gauche ou Croix', kb: 'A / D ou ← / →' },
    { action: 'S’accroupir (esquiver les tirs)', pad: 'Stick / Croix Bas (maintenir)', kb: 'S / ↓ (maintenir)' },
    { action: 'Sauter / Double saut / Saut mural', pad: labels.jump, kb: 'Espace / W / ↑' },
    { action: 'Se balancer sur la toile', pad: `${labels.swing} (maintenir)`, kb: 'Maj / E / Clic droit' },
    { action: 'Tirer une toile (ralentit)', pad: labels.shoot, kb: 'Clic gauche / F / J' },
    { action: 'Tirer en l’air (vers le haut)', pad: `Haut + ${labels.shoot}`, kb: 'R / Clic au-dessus / ↑ + F' },
    { action: 'Coup de pied mêlée', pad: labels.melee, kb: 'K / X' },
    { action: 'Esquive rapide', pad: labels.dash, kb: 'L / C' },
    { action: 'Pause / Reprendre', pad: labels.pause, kb: 'Échap / P' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-white/15 rounded-xl comic-shadow overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="font-display text-3xl font-bold tracking-wide text-white">
            Commandes et Manette
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Live Gamepad Detection & Tester */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  gamepad.connected
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">
                  {gamepad.connected ? `${gamepad.name} détectée` : 'Aucune manette détectée'}
                </div>
                <div className="text-xs text-slate-400">
                  {gamepad.connected
                    ? 'Vibrations, menus à la manette et LB/RB pour changer d’onglet Marché.'
                    : 'Branchez une manette Xbox, PlayStation ou Switch et appuyez sur un bouton.'}
                </div>
              </div>
            </div>
            {gamepad.connected && (
              <div className="font-mono text-xs text-slate-300 tabular-nums">
                {gamepad.pressedButtons.length > 0
                  ? `Bouton : ${gamepad.pressedButtons.join(', ')}`
                  : `Stick : ${gamepad.leftStick.x.toFixed(1)} / ${gamepad.leftStick.y.toFixed(1)}`}
              </div>
            )}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs text-slate-400 border-b border-white/10">
                  <th className="py-2 pr-4 font-medium">Action</th>
                  <th className="py-2 pr-4 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <Gamepad2 className="w-3.5 h-3.5 text-emerald-300" /> Manette
                    </span>
                  </th>
                  <th className="py-2 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <Keyboard className="w-3.5 h-3.5 text-sky-300" /> Clavier / Souris
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((r) => (
                  <tr key={r.action}>
                    <td className="py-2.5 pr-4 text-slate-100">{r.action}</td>
                    <td className="py-2.5 pr-4 font-mono text-xs text-emerald-300">{r.pad}</td>
                    <td className="py-2.5 font-mono text-xs text-sky-300">{r.kb}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Compris
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
