'use client';

import { useState, useEffect } from 'react';
import { useThemeStore } from '@/stores/use-theme-store';
import { THEME } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function ThemeCustomizer() {
  const {
    primaryColor,
    sidebarStyle,
    setPrimaryColor,
    setSidebarStyle,
    resetToDefault,
  } = useThemeStore();

  const [colorInput, setColorInput] = useState<string>(primaryColor);

  // Sync colorInput with store changes
  useEffect(() => {
    setColorInput(primaryColor);
  }, [primaryColor]);

  const handleColorChange = (color: string) => {
    if (/^#[0-9A-F]{6}$/i.test(color)) {
      setPrimaryColor(color);
    }
  };

  const handleSidebarStyleChange = (style: 'dark' | 'light' | 'colored') => {
    setSidebarStyle(style);
  };

  const presetColors = [
    { name: 'Black (Default)', color: '#1a1a1a' },
    { name: 'Purple', color: '#755aa6' },
    { name: 'Blue', color: '#2563eb' },
    { name: 'Green', color: '#16a34a' },
    { name: 'Red', color: '#dc2626' },
    { name: 'Orange', color: '#ea580c' },
    { name: 'Pink', color: '#db2777' },
    { name: 'Indigo', color: '#4f46e5' },
    { name: 'Teal', color: '#0d9488' },
  ];

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <h3 className="text-lg font-semibold">Theme Customizer</h3>
      <p className="text-muted-foreground text-sm">
        Customize the primary theme color from a single place!
      </p>

      <div className="space-y-2">
        <Label htmlFor="color-input">Custom Color (Hex)</Label>
        <div className="flex gap-2">
          <Input
            id="color-input"
            type="text"
            value={colorInput}
            onChange={(e) => setColorInput(e.target.value)}
            placeholder="#1a1a1a"
            className="font-mono"
          />
          <Button
            onClick={() => handleColorChange(colorInput)}
            disabled={!/^#[0-9A-F]{6}$/i.test(colorInput)}
          >
            Apply
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Preset Colors</Label>
        <div className="grid grid-cols-2 gap-2">
          {presetColors.map((preset) => (
            <Button
              key={preset.name}
              variant="outline"
              size="sm"
              onClick={() => {
                setColorInput(preset.color);
                handleColorChange(preset.color);
              }}
              className="justify-start"
            >
              <div
                className="mr-2 h-4 w-4 rounded-full border"
                style={{ backgroundColor: preset.color }}
              />
              {preset.name}
            </Button>
          ))}
        </div>
      </div>

      <Separator />

      <div className="space-y-2">
        <Label>Sidebar Style</Label>
        <Select
          value={sidebarStyle}
          onValueChange={(value) =>
            handleSidebarStyleChange(value as 'dark' | 'light' | 'colored')
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dark">🌙 Dark Sidebar (Recommended)</SelectItem>
            <SelectItem value="light">☀️ Light Sidebar</SelectItem>
            <SelectItem value="colored">🎨 Colored Sidebar</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-muted-foreground text-xs">
          Choose how the sidebar should look with your theme color
        </p>
      </div>

      <Button
        variant="secondary"
        onClick={() => {
          setColorInput(THEME.primary.hex);
          resetToDefault();
        }}
        className="w-full"
      >
        Reset to Default
      </Button>
    </div>
  );
}
