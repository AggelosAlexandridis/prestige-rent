import EStyleSheet from 'react-native-extended-stylesheet';
import { Image, Pressable, Text, View } from 'react-native';
import UnlikedIcon from '../assets/like.svg';
import LikedIcon from '../assets/like_red.svg';
import { queryClient, useAppMutation } from '../utils/Api';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Config from '../utils/Config';
import { showMessage } from 'react-native-flash-message';
import DeleteIcon from '../assets/trash.svg';
import DeleteConfirmationPopup from './popups/DeleteConfirmationPopup';

interface CarProps {
  item: any;
  index: number;
  fromAdmin?: boolean;
}

function determineBooking(bookedTill: string) {
  if (!bookedTill) return 'Booked';

  const date = new Date(bookedTill);
  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  return isToday
    ? `Booked till ${date.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
      })}`
    : `Booked till ${date.toLocaleDateString('en-GB')}`;
}

export default function CarCard(props: CarProps) {
  const navigate = useNavigate();
  const [hover, setHover] = useState(false);
  const [confirmationVisible, setConfirmationVisible] = useState(false);

  const addLike = useAppMutation({
    path: 'likes',
    params: { car_id: props?.item?.id },
    mutationOptions: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['cars'] });
        queryClient.invalidateQueries({ queryKey: ['likes'] });
      },
      onError: (error: any) => {
        console.log(error?.response?.data, error.status === 'rate_limit_error');
        showMessage({
          message: 'Error',
          description:
            error?.response?.data?.status === 'rate_limit_error'
              ? error?.response?.data?.message
              : 'Network Error',
          type: 'danger',
          duration: 2000,
        });
      },
    },
  });

  const deleteLike = useAppMutation({
    method: 'delete',
    path: `likes?car_id=${props?.item?.id}`,
    params: {},
    mutationOptions: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['cars'] });
        queryClient.invalidateQueries({ queryKey: ['likes'] });
      },
      onError: (error: any) => {
        showMessage({
          message: 'Error',
          description:
            error?.response?.data?.status === 'rate_limit_error'
              ? error?.response?.data?.message
              : 'Network Error',
          type: 'danger',
          duration: 2000,
        });
      },
    },
  });

  const deleteCar = useAppMutation({
    path: `admin/cars/${props.item.id}`,
    method: 'delete',
    mutationOptions: {
      enabled: props?.fromAdmin,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['cars'] });
        showMessage({
          message: 'Success',
          description: 'Deleted Successfully',
          type: 'success',
          duration: 2000,
        });
      },
      onError: (error: any) => {
        showMessage({
          message: 'Error',
          description: 'Network Error',
          type: 'danger',
          duration: 2000,
        });
      },
    },
  });

  return (
    <>
      <Pressable
        style={[styles.container, hover && { transform: [{ scale: 1.05 }] }]}
        key={props?.index}
        onPress={() =>
          navigate(props?.fromAdmin ? `/admin/cars/${props?.item?.id}` : `/cars/${props?.item?.id}`)
        }
        onHoverIn={() => setHover(true)}
        onHoverOut={() => setHover(false)}
      >
        <View style={styles.top}>
          <View
            style={[
              styles.availability,
              props?.item?.available
                ? { backgroundColor: '#1fc51f' }
                : { backgroundColor: Config.DISABLE_COLOR, width: 160 },
            ]}
          >
            <Text style={styles.availableText}>
              {props?.item?.available ? 'Available' : determineBooking(props?.item?.booked_till)}
            </Text>
          </View>
          {props?.fromAdmin ? (
            <Pressable style={{}} onPress={() => setConfirmationVisible(true)}>
              <Image source={{ uri: DeleteIcon }} style={styles.like} />
            </Pressable>
          ) : (
            <Pressable
              style={{}}
              onPress={() => (props?.item?.liked ? deleteLike.mutate({}) : addLike.mutate({}))}
            >
              <Image
                source={{ uri: props?.item?.liked ? LikedIcon : UnlikedIcon }}
                style={styles.like}
              />
            </Pressable>
          )}
        </View>
        <View style={styles.middle}>
          <Image source={{ uri: props?.item?.path }} style={styles.carImage} />
        </View>
        <View style={styles.bottom}>
          <View style={styles.left}>
            <Text style={styles.backgroundText}>{props?.item?.brand}</Text>
            <Text
              style={styles.foregroundText}
            >{`${props?.item?.model}, ${props?.item?.year}`}</Text>
          </View>
          <View style={styles.right}>
            <Text style={styles.foregroundText}>{`${props?.item?.hourly_price}€`}</Text>
            <Text style={styles.backgroundText}>{'/ hour'}</Text>
          </View>
        </View>
      </Pressable>
      <DeleteConfirmationPopup
        onClose={() => setConfirmationVisible(!confirmationVisible)}
        isVisible={confirmationVisible}
        onConfirmation={() => {
          deleteCar.mutate({});
          setConfirmationVisible(false);
        }}
      />
    </>
  );
}

const styles = EStyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#c8c8c8',
    borderRadius: 10,
    width: 325,
    height: 200,
    padding: 10,
    flexDirection: 'column',
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  availability: {
    width: 70,
    height: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  availableText: {
    color: '#f6f6f6',
  },
  like: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  middle: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
  },
  carImage: { height: 110, width: '100%', resizeMode: 'contain' },
  bottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  backgroundText: {
    fontSize: 14,
    fontWeight: 400,
    color: 'gray',
  },
  foregroundText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  right: {
    flexDirection: 'row',
    gap: 5,
    alignSelf: 'flex-end',
    justifyContent: 'center',
  },
  charge: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
