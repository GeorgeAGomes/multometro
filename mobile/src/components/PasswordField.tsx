import { useState } from 'react';
import { IconButton } from './IconButton';
import { TextField, type TextFieldProps } from './TextField';

export function PasswordField(props: Omit<TextFieldProps, 'secureTextEntry' | 'trailing'>) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      secureTextEntry={!visible}
      trailing={
        <IconButton
          icon={visible ? 'eye-off-outline' : 'eye-outline'}
          label={`${visible ? 'Ocultar' : 'Mostrar'} ${props.label.toLowerCase()}`}
          disabled={props.editable === false}
          onPress={() => setVisible((previous) => !previous)}
        />
      }
    />
  );
}
