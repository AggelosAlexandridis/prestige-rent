import { Pressable, StyleSheet, Text, View } from 'react-native-web';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function Home() {
  const navigate = useNavigate();

  return (
    <>
      <Navbar title={'test'} />
      <View style={styles.container}>
        <Text style={styles.title}>Prestige Rent Dashboard</Text>

        <Pressable style={styles.button} onPress={() => navigate('/cars')}>
          <Text style={styles.buttonText}>View Cars</Text>
        </Pressable>

        <Pressable style={styles.button} onPress={() => navigate('/booking')}>
          <Text style={styles.buttonText}>Your Bookings</Text>
        </Pressable>

        <Pressable style={styles.button} onPress={() => navigate('/profile')}>
          <Text style={styles.buttonText}>Profile</Text>
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginVertical: 6,
    width: 200,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
  },
});
