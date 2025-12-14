import { Text, View } from '@/components/Themed';
import { Ionicons } from '@expo/vector-icons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { useEffect, useRef, useState } from 'react';
import {
	Button,
	Image,
	Pressable,
	StyleSheet,
	TouchableOpacity,
} from 'react-native';
import ImageView from 'react-native-image-viewing';

export default function Index() {
	const [facing, setFacing] = useState<CameraType>('back');
	const [permission, requestPermission] = useCameraPermissions();
	const [mediaPermission, requestMediaPermission] =
		MediaLibrary.usePermissions();
	const [photos, setPhotos] = useState<Array<{ uri: string }>>([]);
	const [currentImageIndex, setCurrentImageIndex] = useState(0);
	const [isImageViewVisible, setIsImageViewVisible] = useState(false);

	const cameraRef = useRef<CameraView | null>(null);

	// Load recent photos from gallery
	useEffect(() => {
		const fetchPhotos = async () => {
			if (!mediaPermission?.granted) return;

			try {
				const { assets } = await MediaLibrary.getAssetsAsync({
					first: 50, // load 50 recent photos
					sortBy: [['creationTime', false]],
					mediaType: ['photo'],
				});
				setPhotos(assets.map((asset) => ({ uri: asset.uri })));
			} catch (error) {
				console.error('Failed to load gallery photos:', error);
			}
		};

		fetchPhotos();
	}, [mediaPermission]);

	if (!permission || !mediaPermission) return <View />;

	if (!permission.granted) {
		return (
			<View style={styles.container}>
				<Text style={styles.message}>
					We need your permission to show the camera
				</Text>
				<Button onPress={requestPermission} title="Grant Permission" />
			</View>
		);
	}

	if (!mediaPermission.granted) {
		return (
			<View style={styles.container}>
				<Text>Media permission needed</Text>
				<TouchableOpacity onPress={requestMediaPermission}>
					<Text>Grant Media Permission</Text>
				</TouchableOpacity>
			</View>
		);
	}

	const toggleCameraFacing = () => {
		setFacing((current) => (current === 'back' ? 'front' : 'back'));
	};

	const takePhoto = async () => {
		if (!cameraRef.current) return;

		try {
			const photo = await cameraRef.current.takePictureAsync();
			const asset = await MediaLibrary.createAssetAsync(photo.uri);
			setPhotos((prev) => [{ uri: asset.uri }, ...prev]);
		} catch (error) {
			console.error('Failed to take photo or save:', error);
		}
	};

	return (
		<View style={styles.container}>
			<CameraView style={styles.camera} facing={facing} ref={cameraRef} />
			<View style={styles.location}>
				<FontAwesome6 name="location-crosshairs" size={20} color="#4bd205" />
				<Text style={styles.text}>LOCATION ACQUIRED</Text>
			</View>
			<FontAwesome6
				name="gear"
				size={18}
				color="#d1eec0"
				style={styles.setting}
			/>
			<View style={styles.buttonsWrapper}>
				{/* Display latest photo in full screen */}
				{photos[0] && (
					<TouchableOpacity
						style={styles.imageview}
						onPress={() => {
							setCurrentImageIndex(0);
							setIsImageViewVisible(true);
						}}
					>
						<Image
							source={{ uri: photos[0].uri ?? undefined }}
							style={styles.fullImage}
						/>
					</TouchableOpacity>
				)}

				{/* Fullscreen image viewer for all photos */}
				<ImageView
					images={photos.map((p) => ({ uri: p.uri }))}
					imageIndex={currentImageIndex}
					visible={isImageViewVisible}
					onRequestClose={() => setIsImageViewVisible(false)}
					onImageIndexChange={setCurrentImageIndex}
					HeaderComponent={() => (
						<View
							style={{
								position: 'absolute',
								top: 70,
								right: 20,
								zIndex: 10,
							}}
						>
							<Pressable
								onPress={() => setIsImageViewVisible(false)}
								style={{
									backgroundColor: 'rgba(0,0,0,0.1)',
									borderRadius: 20,
									padding: 6,
								}}
							>
								<Ionicons name="close" size={24} color="white" />
							</Pressable>
						</View>
					)}
				/>

				{/* Camera buttons */}
				<TouchableOpacity style={styles.captureButton} onPress={takePhoto}>
					<View style={styles.innerCircle} />
				</TouchableOpacity>
				{/* rotate camera */}
				<TouchableOpacity style={styles.rotate} onPress={toggleCameraFacing}>
					<FontAwesome6 name="camera-rotate" size={24} color="white" />
				</TouchableOpacity>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1 },
	message: { textAlign: 'center', paddingBottom: 10 },
	camera: { width: '100%', height: 700 },
	buttonsWrapper: {
		position: 'absolute',
		bottom: 60,
		width: '100%',
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingHorizontal: 20,
	},
	rotate: { padding: 12 },
	captureButton: {
		width: 70,
		height: 70,
		borderRadius: 35,
		borderWidth: 4,
		borderColor: 'white',
		justifyContent: 'center',
		alignItems: 'center',
		alignSelf: 'center',
	},
	innerCircle: {
		width: 50,
		height: 50,
		borderRadius: 25,
		backgroundColor: 'white',
	},

	fullImage: { width: '100%', height: '100%', resizeMode: 'contain' },
	imageview: { width: 70, height: 70 },
	location: {
		backgroundColor: 'rgba(18, 48, 2, 0.4)',
		padding: 10,
		position: 'absolute',
		top: 40,
		right: 120,
		borderRadius: 20,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8,
	},
	text: {
		color: 'white',
		fontSize: 11,
		fontWeight: 'normal',
	},
	setting: {
		position: 'absolute',
		top: 46,
		right: 18,
		backgroundColor: 'rgba(16, 48, 2, 0.4)',
		padding: 5,
		borderRadius: 20,
	},
});
